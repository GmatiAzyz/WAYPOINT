const User = require("../models/User");
const Session = require("../models/Session");

const { ACCESS_COOKIE, verifyAccessToken } = require("../utils/tokens");

const protect = async (req, res, next) => {
  try {
    const token = req.cookies?.[ACCESS_COOKIE];

    if (!token) {
      return res.status(401).json({ message: "Not logged in" });
    }

    const decoded = verifyAccessToken(token);

    if (!decoded.id || !decoded.sid) {
      return res.status(401).json({ message: "Invalid session" });
    }

    const user = await User.findById(decoded.id);

    if (!user || user.status === "suspended") {
      return res.status(401).json({ message: "Not authorized" });
    }

    const activeSession = await Session.exists({
      user: user._id,
      familyId: decoded.sid,
      revokedAt: null,
      expiresAt: { $gt: new Date() },
    });

    if (!activeSession) {
      return res.status(401).json({ message: "Session expired or revoked" });
    }

    req.user = user;
    req.sessionFamilyId = decoded.sid;

    next();
  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired session",
    });
  }
};

const authorize =
  (...roles) =>
  (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: "Forbidden" });
    }

    next();
  };

module.exports = { protect, authorize };
