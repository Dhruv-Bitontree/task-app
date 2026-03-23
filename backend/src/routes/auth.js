const { Router } = require("express");
const bcrypt = require("bcryptjs");
const { z } = require("zod");
const { generateToken } = require("../middleware/auth");
const logger = require("../logger");

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().min(1),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

function authRoutes(db) {
  const router = Router();

  router.post("/register", async (req, res) => {
    try {
      const body = registerSchema.parse(req.body);
      const existing = db
        .prepare("SELECT id FROM users WHERE email = ?")
        .get(body.email);
      if (existing) {
        return res.status(409).json({ error: "Email already registered" });
      }
      const hash = await bcrypt.hash(body.password, 10);
      const result = db
        .prepare("INSERT INTO users (email, password, name) VALUES (?, ?, ?)")
        .run(body.email, hash, body.name);
      const user = { id: result.lastInsertRowid, email: body.email, name: body.name };
      logger.info({ userId: user.id }, "User registered");
      res.status(201).json({ user, token: generateToken(user) });
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ error: err.errors });
      }
      logger.error({ err }, "Registration error");
      res.status(500).json({ error: "Internal server error" });
    }
  });

  router.post("/login", async (req, res) => {
    try {
      const body = loginSchema.parse(req.body);
      const user = db
        .prepare("SELECT * FROM users WHERE email = ?")
        .get(body.email);
      if (!user || !(await bcrypt.compare(body.password, user.password))) {
        return res.status(401).json({ error: "Invalid credentials" });
      }
      logger.info({ userId: user.id }, "User logged in");
      const { password, ...safeUser } = user;
      res.json({ user: safeUser, token: generateToken(user) });
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ error: err.errors });
      }
      logger.error({ err }, "Login error");
      res.status(500).json({ error: "Internal server error" });
    }
  });

  return router;
}

module.exports = authRoutes;
