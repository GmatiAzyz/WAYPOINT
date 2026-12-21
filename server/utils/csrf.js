const crypto = require("crypto");

const CSRF_COOKIE = "waypoint_csrf";

const isProduction = process.env.NODE_ENV === "production";

const csrfCookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? "none" : "lax",
  path: "/",
  maxAge: 60 * 60 * 1000, // 1 hour
};

const getCsrfSecret = () => {
  const secret = process.env.CSRF_SECRET;

  if (!secret || secret.length < 64) {
    throw new Error("CSRF_SECRET must be at least 64 characters");
  }

  return secret;
};

// Create a signed CSRF token
const createCsrfToken = () => {
  const randomToken = crypto.randomBytes(32).toString("hex");

  const signature = crypto
    .createHmac("sha256", getCsrfSecret())
    .update(randomToken)
    .digest("hex");

  return `${randomToken}.${signature}`;
};

// Verify token signature
const verifyCsrfToken = (token) => {
  if (typeof token !== "string") return false;

  const parts = token.split(".");

  if (parts.length !== 2) return false;

  const [randomToken, signature] = parts;

  if (!/^[a-f0-9]{64}$/.test(randomToken)) return false;
  if (!/^[a-f0-9]{64}$/.test(signature)) return false;

  const expectedSignature = crypto
    .createHmac("sha256", getCsrfSecret())
    .update(randomToken)
    .digest("hex");

  return crypto.timingSafeEqual(
    Buffer.from(signature, "hex"),
    Buffer.from(expectedSignature, "hex"),
  );
};

// Issue a CSRF token
const issueCsrfToken = (req, res) => {
  const token = createCsrfToken();

  res.cookie(CSRF_COOKIE, token, csrfCookieOptions);

  res.json({ csrfToken: token });
};

// Protect state-changing requests
const requireCsrf = (req, res, next) => {
  const safeMethods = ["GET", "HEAD", "OPTIONS"];

  if (safeMethods.includes(req.method)) {
    return next();
  }

  const expectedOrigin = process.env.CLIENT_URL || "http://localhost:3000";

  const origin = req.get("Origin");

  if (origin !== expectedOrigin) {
    return res.status(403).json({
      message: "Invalid request origin",
    });
  }

  const cookieToken = req.cookies?.[CSRF_COOKIE];
  const headerToken = req.get("X-CSRF-Token");

  if (
    !cookieToken ||
    !headerToken ||
    cookieToken !== headerToken ||
    !verifyCsrfToken(cookieToken)
  ) {
    return res.status(403).json({
      message: "Invalid or missing CSRF token",
    });
  }

  next();
};

module.exports = {
  CSRF_COOKIE,
  issueCsrfToken,
  requireCsrf,
};
