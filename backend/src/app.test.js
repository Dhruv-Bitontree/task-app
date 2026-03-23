const { describe, it, before, after } = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");
const { createDb } = require("./db");
const createApp = require("./app");

// Suppress logs during tests
process.env.LOG_LEVEL = "silent";

describe("API", () => {
  let app, db;

  before(() => {
    db = createDb(":memory:");
    app = createApp(db);
  });

  after(() => {
    db.close();
  });

  it("GET /api/health returns ok", async () => {
    const res = await request(app).get("/api/health");
    assert.equal(res.status, 200);
    assert.equal(res.body.status, "ok");
  });

  describe("Auth", () => {
    const user = { email: "test@example.com", password: "password123", name: "Test User" };

    it("registers a new user", async () => {
      const res = await request(app).post("/api/auth/register").send(user);
      assert.equal(res.status, 201);
      assert.ok(res.body.token);
      assert.equal(res.body.user.email, user.email);
    });

    it("rejects duplicate email", async () => {
      const res = await request(app).post("/api/auth/register").send(user);
      assert.equal(res.status, 409);
    });

    it("rejects invalid registration", async () => {
      const res = await request(app)
        .post("/api/auth/register")
        .send({ email: "bad", password: "12", name: "" });
      assert.equal(res.status, 400);
    });

    it("logs in with correct credentials", async () => {
      const res = await request(app)
        .post("/api/auth/login")
        .send({ email: user.email, password: user.password });
      assert.equal(res.status, 200);
      assert.ok(res.body.token);
    });

    it("rejects wrong password", async () => {
      const res = await request(app)
        .post("/api/auth/login")
        .send({ email: user.email, password: "wrong" });
      assert.equal(res.status, 401);
    });
  });

  describe("Tasks", () => {
    let token;

    before(async () => {
      const res = await request(app)
        .post("/api/auth/register")
        .send({ email: "tasks@example.com", password: "password123", name: "Task User" });
      token = res.body.token;
    });

    it("rejects unauthenticated requests", async () => {
      const res = await request(app).get("/api/tasks");
      assert.equal(res.status, 401);
    });

    it("creates a task", async () => {
      const res = await request(app)
        .post("/api/tasks")
        .set("Authorization", `Bearer ${token}`)
        .send({ title: "Test Task", priority: "high" });
      assert.equal(res.status, 201);
      assert.equal(res.body.title, "Test Task");
      assert.equal(res.body.priority, "high");
      assert.equal(res.body.status, "todo");
    });

    it("lists tasks", async () => {
      const res = await request(app)
        .get("/api/tasks")
        .set("Authorization", `Bearer ${token}`);
      assert.equal(res.status, 200);
      assert.ok(Array.isArray(res.body));
      assert.ok(res.body.length >= 1);
    });

    it("filters tasks by status", async () => {
      const res = await request(app)
        .get("/api/tasks?status=todo")
        .set("Authorization", `Bearer ${token}`);
      assert.equal(res.status, 200);
      assert.ok(res.body.every((t) => t.status === "todo"));
    });

    it("updates a task", async () => {
      const create = await request(app)
        .post("/api/tasks")
        .set("Authorization", `Bearer ${token}`)
        .send({ title: "Update Me" });
      const res = await request(app)
        .put(`/api/tasks/${create.body.id}`)
        .set("Authorization", `Bearer ${token}`)
        .send({ status: "done", title: "Updated" });
      assert.equal(res.status, 200);
      assert.equal(res.body.status, "done");
      assert.equal(res.body.title, "Updated");
    });

    it("deletes a task", async () => {
      const create = await request(app)
        .post("/api/tasks")
        .set("Authorization", `Bearer ${token}`)
        .send({ title: "Delete Me" });
      const res = await request(app)
        .delete(`/api/tasks/${create.body.id}`)
        .set("Authorization", `Bearer ${token}`);
      assert.equal(res.status, 204);
    });

    it("returns 404 for non-existent task", async () => {
      const res = await request(app)
        .get("/api/tasks/9999")
        .set("Authorization", `Bearer ${token}`);
      assert.equal(res.status, 404);
    });

    it("searches tasks", async () => {
      await request(app)
        .post("/api/tasks")
        .set("Authorization", `Bearer ${token}`)
        .send({ title: "Unique Searchable Task" });
      const res = await request(app)
        .get("/api/tasks?search=Unique%20Searchable")
        .set("Authorization", `Bearer ${token}`);
      assert.equal(res.status, 200);
      assert.ok(res.body.some((t) => t.title === "Unique Searchable Task"));
    });
  });
});
