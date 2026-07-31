import assert from "node:assert/strict";
import test from "node:test";
import type { AddressInfo } from "node:net";
import { createTodoServer } from "../src/server.js";

async function withServer(run: (origin: string) => Promise<void>): Promise<void> {
  const server = createTodoServer();
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address() as AddressInfo;
  try {
    await run(`http://127.0.0.1:${port}`);
  } finally {
    await new Promise<void>((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve())),
    );
  }
}

test("serves health and the complete todo lifecycle", async () => {
  await withServer(async (origin) => {
    const health = await fetch(`${origin}/healthz`);
    assert.equal(health.status, 200);
    assert.deepEqual(await health.json(), { ok: true });

    const createdResponse = await fetch(`${origin}/todos`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ title: "Review Scruffy output" }),
    });
    assert.equal(createdResponse.status, 201);
    const created = (await createdResponse.json()) as { id: string; completed: boolean };

    const toggle = await fetch(`${origin}/todos/${created.id}/toggle`, { method: "PATCH" });
    assert.equal(toggle.status, 200);
    assert.equal(((await toggle.json()) as { completed: boolean }).completed, true);

    const list = await fetch(`${origin}/todos`);
    assert.equal(((await list.json()) as { todos: unknown[] }).todos.length, 1);

    const removed = await fetch(`${origin}/todos/${created.id}`, { method: "DELETE" });
    assert.equal(removed.status, 204);
  });
});

test("returns useful errors for invalid input and missing routes", async () => {
  await withServer(async (origin) => {
    const invalid = await fetch(`${origin}/todos`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ title: "" }),
    });
    assert.equal(invalid.status, 400);

    const missing = await fetch(`${origin}/missing`);
    assert.equal(missing.status, 404);
  });
});
