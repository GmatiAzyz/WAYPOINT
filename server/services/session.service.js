const crypto = require("crypto");
const Session = require("../models/Session");

const {
  REFRESH_TOKEN_TTL_MS,
  signAccessToken,
  generateRefreshToken,
  hashToken,
} = require("../utils/tokens");

// Create a new login session
const createSession = async (userId, metadata = {}) => {
  const familyId = crypto.randomUUID();
  const refreshToken = generateRefreshToken();

  await Session.create({
    user: userId,
    tokenHash: hashToken(refreshToken),
    familyId,
    expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL_MS),
    userAgent: metadata.userAgent,
    ipAddress: metadata.ipAddress,
  });

  const accessToken = signAccessToken(userId, familyId);

  return {
    accessToken,
    refreshToken,
  };
};

// Rotate an existing refresh token
const rotateRefreshToken = async (refreshToken, metadata = {}) => {
  if (!refreshToken) {
    throw new Error("REFRESH_TOKEN_INVALID");
  }

  const oldTokenHash = hashToken(refreshToken);

  const oldSession = await Session.findOne({
    tokenHash: oldTokenHash,
  });

  if (!oldSession) {
    throw new Error("REFRESH_TOKEN_INVALID");
  }

  const now = new Date();

  if (oldSession.revokedAt && oldSession.replacedByTokenHash) {
    await revokeSessionFamily(oldSession.user, oldSession.familyId);
    throw new Error("REFRESH_TOKEN_REUSE");
  }

  if (oldSession.revokedAt || oldSession.expiresAt <= now) {
    throw new Error("REFRESH_TOKEN_INVALID");
  }

  const newRefreshToken = generateRefreshToken();
  const newTokenHash = hashToken(newRefreshToken);

  const claimedSession = await Session.findOneAndUpdate(
    {
      _id: oldSession._id,
      revokedAt: null,
      expiresAt: { $gt: now },
    },
    {
      $set: {
        revokedAt: now,
        replacedByTokenHash: newTokenHash,
        lastUsedAt: now,
      },
    },
    { new: true },
  );

  if (!claimedSession) {
    const latestSession = await Session.findById(oldSession._id);

    if (latestSession?.replacedByTokenHash) {
      await revokeSessionFamily(oldSession.user, oldSession.familyId);
      throw new Error("REFRESH_TOKEN_REUSE");
    }

    throw new Error("REFRESH_TOKEN_INVALID");
  }

  try {
    await Session.create({
      user: oldSession.user,
      tokenHash: newTokenHash,
      familyId: oldSession.familyId,
      expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL_MS),
      userAgent: metadata.userAgent,
      ipAddress: metadata.ipAddress,
    });
  } catch (error) {
    await revokeSessionFamily(oldSession.user, oldSession.familyId);
    throw error;
  }

  const accessToken = signAccessToken(
    oldSession.user.toString(),
    oldSession.familyId,
  );

  return {
    accessToken,
    refreshToken: newRefreshToken,
  };
};

// Revoke every token belonging to one login session family
const revokeSessionFamily = async (userId, familyId) => {
  await Session.updateMany(
    {
      user: userId,
      familyId,
      revokedAt: null,
    },
    {
      $set: {
        revokedAt: new Date(),
      },
    },
  );
};

// Revoke every session belonging to a user
const revokeAllUserSessions = async (userId) => {
  await Session.updateMany(
    {
      user: userId,
      revokedAt: null,
    },
    {
      $set: {
        revokedAt: new Date(),
      },
    },
  );
};

// Revoke every session except the current login session family
const revokeOtherUserSessions = async (userId, currentFamilyId) => {
  if (!currentFamilyId) {
    throw new Error("CURRENT_SESSION_REQUIRED");
  }

  await Session.updateMany(
    {
      user: userId,
      familyId: { $ne: currentFamilyId },
      revokedAt: null,
    },
    {
      $set: {
        revokedAt: new Date(),
      },
    },
  );
};

module.exports = {
  createSession,
  rotateRefreshToken,
  revokeSessionFamily,
  revokeAllUserSessions,
  revokeOtherUserSessions,
};
