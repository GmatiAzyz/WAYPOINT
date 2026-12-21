const User = require("../models/User");
const Session = require("../models/Session");

const {
  createSession,
  rotateRefreshToken,
  revokeSessionFamily,
  revokeAllUserSessions,
  revokeOtherUserSessions,
} = require("../services/session.service");

const {
  REFRESH_COOKIE,
  hashToken,
  setAuthCookies,
  clearAuthCookies,
} = require("../utils/tokens");

const serializeUser = (user) => ({
  _id: user._id,
  firstName: user.firstName,
  lastName: user.lastName,
  userName: user.userName,
  email: user.email,
  role: user.role,
  providerType: user.providerType,
});

// POST /api/auth/register
const register = async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      userName,
      email,
      dateOfBirth,
      tel,
      password,
      providerType,
      vehicleType,
      wantsToBeProvider,
    } = req.body;

    if (
      wantsToBeProvider === true &&
      !["driver", "courier", "company"].includes(providerType)
    ) {
      return res.status(400).json({
        message: "A valid provider type is required",
      });
    }

    const role = wantsToBeProvider === true ? "provider" : "customer";

    const user = await User.create({
      firstName,
      lastName,
      userName,
      email: email?.trim().toLowerCase(),
      dateOfBirth,
      tel,
      password,
      role,
      providerType: role === "provider" ? providerType : undefined,
      vehicleType:
        role === "provider" && providerType !== "company"
          ? vehicleType
          : undefined,
    });

    const session = await createSession(user._id, {
      userAgent: req.get("user-agent"),
      ipAddress: req.ip,
    });

    setAuthCookies(res, session.accessToken, session.refreshToken);

    return res.status(201).json({
      user: serializeUser(user),
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "An account with this email or username already exists",
      });
    }

    return res.status(400).json({
      message: error.message,
    });
  }
};

// POST /api/auth/login
const login = async (req, res) => {
  try {
    const { identity, password } = req.body;

    if (
      typeof identity !== "string" ||
      typeof password !== "string" ||
      !identity.trim() ||
      !password
    ) {
      return res.status(400).json({
        message: "Email/username and password are required",
      });
    }

    const normalizedIdentity = identity.trim();

    const user = await User.findOne({
      $or: [
        { email: normalizedIdentity.toLowerCase() },
        { userName: normalizedIdentity },
      ],
    }).select("+password");

    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({
        message: "Invalid email/username or password",
      });
    }

    if (user.status === "suspended") {
      return res.status(403).json({
        message: "Account suspended",
      });
    }

    const session = await createSession(user._id, {
      userAgent: req.get("user-agent"),
      ipAddress: req.ip,
    });

    setAuthCookies(res, session.accessToken, session.refreshToken);

    return res.json({
      user: serializeUser(user),
    });
  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      message: "Login failed",
    });
  }
};

// GET /api/auth/me
const getMe = async (req, res) => {
  return res.json({
    user: {
      ...serializeUser(req.user),
      subscriptionState: req.user.subscriptionState(),
    },
  });
};

// POST /api/auth/change-password
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (
      typeof currentPassword !== "string" ||
      typeof newPassword !== "string" ||
      !currentPassword ||
      !newPassword
    ) {
      return res.status(400).json({
        message: "Current password and new password are required",
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        message: "New password must contain at least 8 characters",
      });
    }

    if (newPassword === currentPassword) {
      return res.status(400).json({
        message: "New password must be different from your current password",
      });
    }

    const user = await User.findById(req.user._id).select("+password");

    if (!user || !(await user.matchPassword(currentPassword))) {
      return res.status(401).json({
        message: "Your current password is incorrect",
      });
    }

    user.password = newPassword;
    await user.save();

    await revokeOtherUserSessions(user._id, req.sessionFamilyId);

    return res.json({
      message: "Password updated. Other devices have been signed out.",
    });
  } catch (error) {
    console.error("Change password error:", error);

    return res.status(500).json({
      message: "Could not update password",
    });
  }
};

// POST /api/auth/refresh
const refresh = async (req, res) => {
  try {
    const refreshToken = req.cookies?.[REFRESH_COOKIE];

    if (!refreshToken) {
      clearAuthCookies(res);
      return res.status(401).json({
        message: "Refresh token missing",
      });
    }

    const session = await rotateRefreshToken(refreshToken, {
      userAgent: req.get("user-agent"),
      ipAddress: req.ip,
    });

    setAuthCookies(res, session.accessToken, session.refreshToken);

    return res.json({
      message: "Session refreshed",
    });
  } catch (error) {
    console.error("Refresh error:", error);

    clearAuthCookies(res);

    if (
      error.message === "REFRESH_TOKEN_INVALID" ||
      error.message === "REFRESH_TOKEN_REUSE"
    ) {
      return res.status(401).json({
        message: "Session expired. Please log in again.",
      });
    }

    return res.status(500).json({
      message: "Could not refresh session",
    });
  }
};

// POST /api/auth/logout
const logout = async (req, res) => {
  try {
    const refreshToken = req.cookies?.[REFRESH_COOKIE];

    if (refreshToken) {
      const session = await Session.findOne({
        tokenHash: hashToken(refreshToken),
      });

      if (session) {
        await revokeSessionFamily(session.user, session.familyId);
      }
    }

    clearAuthCookies(res);

    return res.json({
      message: "Logged out successfully",
    });
  } catch (error) {
    console.error("Logout error:", error);

    clearAuthCookies(res);

    return res.status(500).json({
      message: "Could not complete logout",
    });
  }
};

// POST /api/auth/logout-all
const logoutAll = async (req, res) => {
  try {
    await revokeAllUserSessions(req.user._id);

    clearAuthCookies(res);

    return res.json({
      message: "All sessions logged out successfully",
    });
  } catch (error) {
    console.error("Logout-all error:", error);

    clearAuthCookies(res);

    return res.status(500).json({
      message: "Could not log out all sessions",
    });
  }
};

module.exports = {
  register,
  login,
  getMe,
  changePassword,
  refresh,
  logout,
  logoutAll,
};
