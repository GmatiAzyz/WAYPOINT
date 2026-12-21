const jwt = require("jsonwebtoken");
const crypto = require("crypto");

// Token lifetimes
const ACCESS_TOKEN_TTL = "15m";
const REFRESH_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;

// Cookie names
const ACCESS_COOKIE = "waypoint_access";
const REFRESH_COOKIE = "waypoint_refresh";

// Cookie security configuration
const isProduction = process.env.NODE_ENV === "production";

const baseCookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? "none" : "lax",
};

const accessCookieOptions = {
  ...baseCookieOptions,
  path: "/",
  maxAge: 15 * 60 * 1000,
};

const refreshCookieOptions = {
  ...baseCookieOptions,
  path: "/api/auth",
  maxAge: REFRESH_TOKEN_TTL_MS,
};

// Generate a short-lived access JWT
const signAccessToken = (userId, familyId) => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured");
  }

  return jwt.sign(
    {
      id: userId,
      sid: familyId,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: ACCESS_TOKEN_TTL,
    },
  );
};

// Generate a cryptographically random refresh token
const generateRefreshToken = () => {
  return crypto.randomBytes(32).toString("hex");
};

// Hash refresh tokens before storing them in MongoDB
const hashToken = (token) => {
  return crypto.createHash("sha256").update(token).digest("hex");
};

// Verify access JWT
const verifyAccessToken = (token) => {
  return jwt.verify(token, process.env.JWT_SECRET);
};

// Set authentication cookies
const setAuthCookies = (res, accessToken, refreshToken) => {
  res.cookie(ACCESS_COOKIE, accessToken, accessCookieOptions);
  res.cookie(REFRESH_COOKIE, refreshToken, refreshCookieOptions);
};

// Clear authentication cookies
const clearAuthCookies = (res) => {
  res.clearCookie(ACCESS_COOKIE, {
    ...baseCookieOptions,
    path: "/",
  });

  res.clearCookie(REFRESH_COOKIE, {
    ...baseCookieOptions,
    path: "/api/auth",
  });
};

module.exports = {
  ACCESS_COOKIE,
  REFRESH_COOKIE,
  REFRESH_TOKEN_TTL_MS,
  signAccessToken,
  generateRefreshToken,
  hashToken,
  verifyAccessToken,
  setAuthCookies,
  clearAuthCookies,
};
