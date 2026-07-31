import { randomUUID } from "node:crypto";

export interface Todo {
  id: string;
  title: string;
  completed: boolean;
  createdAt: string;
}

export class TodoStore {
  readonly #todos = new Map<string, Todo>();

  list(): Todo[] {
    return [...this.#todos.values()];
  }

  create(title: string): Todo {
    const normalized = title.trim();
    if (normalized.length === 0) throw new Error("title is required");
    if (normalized.length > 200) throw new Error("title must be at most 200 characters");

    const todo: Todo = {
      id: randomUUID(),
      title: normalized,
      completed: false,
      createdAt: new Date().toISOString(),
    };
    this.#todos.set(todo.id, todo);
    return todo;
  }

  toggle(id: string): Todo | null {
    const existing = this.#todos.get(id);
    if (!existing) return null;

    const updated = { ...existing, completed: !existing.completed };
    this.#todos.set(id, updated);
    return updated;
  }

  delete(id: string): boolean {
    return this.#todos.delete(id);
  }
}
