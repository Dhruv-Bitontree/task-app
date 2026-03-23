const jwt = require("jsonwebtoken");
const logger = require("../logger");

const JWT_SECRET = process.env.JWT_SECRET || "dev-secret-change-in-production";

function generateToken(user) {
  return jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, {
    expiresIn: "7d",
  });
}

function authenticate(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    logger.warn("Missing or invalid authorization header");
    return res.status(401).json({ error: "Authentication required" });
  }

  try {
    const token = header.slice(7);
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    next();
  } catch (err) {
    logger.warn({ err }, "Invalid token");
    return res.status(401).json({ error: "Invalid or expired token" });
  }
}

module.exports = { generateToken, authenticate, JWT_SECRET };
