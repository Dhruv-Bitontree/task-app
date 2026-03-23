const { Router } = require("express");
const { z } = require("zod");
const { authenticate } = require("../middleware/auth");
const logger = require("../logger");

const createTaskSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional().default(""),
  status: z.enum(["todo", "in_progress", "done"]).optional().default("todo"),
  priority: z.enum(["low", "medium", "high"]).optional().default("medium"),
  due_date: z.string().nullable().optional(),
});

const updateTaskSchema = createTaskSchema.partial();

function taskRoutes(db) {
  const router = Router();
  router.use(authenticate);

  // List tasks
  router.get("/", (req, res) => {
    try {
      const { status, priority, search } = req.query;
      let sql = "SELECT * FROM tasks WHERE user_id = ?";
      const params = [req.user.id];

      if (status) {
        sql += " AND status = ?";
        params.push(status);
      }
      if (priority) {
        sql += " AND priority = ?";
        params.push(priority);
      }
      if (search) {
        sql += " AND (title LIKE ? OR description LIKE ?)";
        params.push(`%${search}%`, `%${search}%`);
      }

      sql += " ORDER BY created_at DESC";
      const tasks = db.prepare(sql).all(...params);
      logger.info({ userId: req.user.id, count: tasks.length }, "Tasks listed");
      res.json(tasks);
    } catch (err) {
      logger.error({ err }, "Error listing tasks");
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Get single task
  router.get("/:id", (req, res) => {
    const task = db
      .prepare("SELECT * FROM tasks WHERE id = ? AND user_id = ?")
      .get(req.params.id, req.user.id);
    if (!task) return res.status(404).json({ error: "Task not found" });
    res.json(task);
  });

  // Create task
  router.post("/", (req, res) => {
    try {
      const body = createTaskSchema.parse(req.body);
      const result = db
        .prepare(
          "INSERT INTO tasks (user_id, title, description, status, priority, due_date) VALUES (?, ?, ?, ?, ?, ?)"
        )
        .run(
          req.user.id,
          body.title,
          body.description,
          body.status,
          body.priority,
          body.due_date || null
        );
      const task = db
        .prepare("SELECT * FROM tasks WHERE id = ?")
        .get(result.lastInsertRowid);
      logger.info({ taskId: task.id, userId: req.user.id }, "Task created");
      res.status(201).json(task);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ error: err.errors });
      }
      logger.error({ err }, "Error creating task");
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Update task
  router.put("/:id", (req, res) => {
    try {
      const existing = db
        .prepare("SELECT * FROM tasks WHERE id = ? AND user_id = ?")
        .get(req.params.id, req.user.id);
      if (!existing) return res.status(404).json({ error: "Task not found" });

      const body = updateTaskSchema.parse(req.body);
      const updated = { ...existing, ...body, updated_at: new Date().toISOString() };

      db.prepare(
        "UPDATE tasks SET title=?, description=?, status=?, priority=?, due_date=?, updated_at=? WHERE id=?"
      ).run(
        updated.title,
        updated.description,
        updated.status,
        updated.priority,
        updated.due_date || null,
        updated.updated_at,
        req.params.id
      );

      const task = db.prepare("SELECT * FROM tasks WHERE id = ?").get(req.params.id);
      logger.info({ taskId: task.id }, "Task updated");
      res.json(task);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ error: err.errors });
      }
      logger.error({ err }, "Error updating task");
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Delete task
  router.delete("/:id", (req, res) => {
    const existing = db
      .prepare("SELECT * FROM tasks WHERE id = ? AND user_id = ?")
      .get(req.params.id, req.user.id);
    if (!existing) return res.status(404).json({ error: "Task not found" });

    db.prepare("DELETE FROM tasks WHERE id = ?").run(req.params.id);
    logger.info({ taskId: req.params.id }, "Task deleted");
    res.status(204).end();
  });

  return router;
}

module.exports = taskRoutes;
