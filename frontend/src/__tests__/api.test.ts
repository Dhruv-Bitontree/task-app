import { describe, it, expect, vi, beforeEach } from "vitest";
import { api } from "@/lib/api";

const mockFetch = vi.fn();
global.fetch = mockFetch;

beforeEach(() => {
  mockFetch.mockReset();
});

describe("api", () => {
  it("login sends correct request", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: () => Promise.resolve({ user: { id: 1, email: "a@b.com" }, token: "tok" }),
    });

    const res = await api.login({ email: "a@b.com", password: "pass" });
    expect(res.token).toBe("tok");
    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringContaining("/auth/login"),
      expect.objectContaining({ method: "POST" })
    );
  });

  it("getTasks sends auth header", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: () => Promise.resolve([]),
    });

    await api.getTasks("my-token");
    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringContaining("/tasks"),
      expect.objectContaining({
        headers: expect.objectContaining({ Authorization: "Bearer my-token" }),
      })
    );
  });

  it("throws on non-ok response", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 401,
      statusText: "Unauthorized",
      json: () => Promise.resolve({ error: "Invalid credentials" }),
    });

    await expect(api.login({ email: "a@b.com", password: "bad" })).rejects.toThrow(
      "Invalid credentials"
    );
  });

  it("deleteTask sends DELETE request", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      status: 204,
    });

    await api.deleteTask("tok", 5);
    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringContaining("/tasks/5"),
      expect.objectContaining({ method: "DELETE" })
    );
  });
});
