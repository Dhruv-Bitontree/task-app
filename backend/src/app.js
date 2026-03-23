const express = require("express");
const cors = require("cors");
const logger = require("./logger");
const authRoutes = require("./routes/auth");
const taskRoutes = require("./routes/tasks");

function createApp(db) {
  const app = express();

  app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:3000" }));
  app.use(express.json());

  // Request logging
  app.use((req, res, next) => {
    const start = Date.now();
    res.on("finish", () => {
      logger.info({
        method: req.method,
        url: req.url,
        status: res.statusCode,
        duration: Date.now() - start,
      });
    });
    next();
  });

  app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
  app.use("/api/auth", authRoutes(db));
  app.use("/api/tasks", taskRoutes(db));

  // Error handler
  app.use((err, _req, res, _next) => {
    logger.error({ err }, "Unhandled error");
    res.status(500).json({ error: "Internal server error" });
  });

  return app;
}

module.exports = createApp;
