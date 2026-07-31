import assert from "node:assert/strict";
import test from "node:test";
import { TodoStore } from "../src/todos.js";

test("creates, lists, toggles, and deletes a todo", () => {
  const store = new TodoStore();
  const created = store.create("  ship the lab  ");

  assert.equal(created.title, "ship the lab");
  assert.equal(created.completed, false);
  assert.deepEqual(store.list(), [created]);

  const toggled = store.toggle(created.id);
  assert.equal(toggled?.completed, true);
  assert.equal(store.delete(created.id), true);
  assert.deepEqual(store.list(), []);
});

test("rejects empty and excessively long titles", () => {
  const store = new TodoStore();
  assert.throws(() => store.create("  "), /title is required/);
  assert.throws(() => store.create("x".repeat(201)), /at most 200/);
});

test("returns null or false for unknown todos", () => {
  const store = new TodoStore();
  assert.equal(store.toggle("missing"), null);
  assert.equal(store.delete("missing"), false);
});
