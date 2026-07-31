import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";
import { fileURLToPath } from "node:url";
import { TodoStore } from "./todos.js";

const MAX_BODY_BYTES = 16 * 1024;

export function createTodoServer(store = new TodoStore()): Server {
  return createServer((request, response) => {
    void route(request, response, store).catch((error: unknown) => {
      console.error(error);
      json(response, 500, { error: "internal error" });
    });
  });
}

async function route(request: IncomingMessage, response: ServerResponse, store: TodoStore): Promise<void> {
  const url = new URL(request.url ?? "/", "http://localhost");

  if (request.method === "GET" && url.pathname === "/healthz") {
    return json(response, 200, { ok: true });
  }

  if (request.method === "GET" && url.pathname === "/todos") {
    return json(response, 200, { todos: store.list() });
  }

  if (request.method === "POST" && url.pathname === "/todos") {
    const body = await readJson(request);
    if (!isObject(body) || typeof body.title !== "string") {
      return json(response, 400, { error: "title is required" });
    }
    try {
      return json(response, 201, store.create(body.title));
    } catch (error) {
      return json(response, 400, { error: error instanceof Error ? error.message : "invalid todo" });
    }
  }

  const match = /^\/todos\/([^/]+)(\/toggle)?$/.exec(url.pathname);
  if (match) {
    const id = decodeURIComponent(match[1] ?? "");
    if (request.method === "PATCH" && match[2] === "/toggle") {
      const todo = store.toggle(id);
      return todo ? json(response, 200, todo) : json(response, 404, { error: "todo not found" });
    }
    if (request.method === "DELETE" && match[2] === undefined) {
      return store.delete(id) ? json(response, 204, null) : json(response, 404, { error: "todo not found" });
    }
  }

  json(response, 404, { error: "not found" });
}

async function readJson(request: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = [];
  let bytes = 0;
  for await (const chunk of request) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    bytes += buffer.length;
    if (bytes > MAX_BODY_BYTES) throw new Error("request body too large");
    chunks.push(buffer);
  }
  const raw = Buffer.concat(chunks).toString("utf8");
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function json(response: ServerResponse, status: number, body: unknown): void {
  if (status === 204) {
    response.writeHead(status).end();
    return;
  }
  const encoded = JSON.stringify(body);
  response.writeHead(status, {
    "content-type": "application/json",
    "content-length": Buffer.byteLength(encoded),
  });
  response.end(encoded);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const port = Number(process.env.PORT ?? 3000);
  createTodoServer().listen(port, () => console.log(`todo lab listening on :${port}`));
}
