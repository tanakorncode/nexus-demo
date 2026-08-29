const assert = require("assert");
const http = require("http");
const app = require("./server");

const server = app.listen(0, async () => {
  const { port } = server.address();

  try {
    let res = await request(port, "GET", "/");
    assert.strictEqual(res.body.message, "nexus-demo — sandbox for the nexus-pick-up-task flow");
    console.log("ok — GET /");

    res = await request(port, "GET", "/health");
    assert.strictEqual(res.body.status, "ok");
    console.log("ok — GET /health");

    // GET /todos on a fresh server returns an empty list
    res = await request(port, "GET", "/todos");
    assert.strictEqual(res.status, 200);
    assert.deepStrictEqual(res.body.todos, []);
    console.log("ok — GET /todos (empty list)");

    // POST /todos with valid text creates a todo (201), text gets trimmed
    res = await request(port, "POST", "/todos", { text: "  Buy milk  " });
    assert.strictEqual(res.status, 201);
    assert.strictEqual(res.body.text, "Buy milk");
    assert.ok(res.body.id);
    assert.ok(res.body.createdAt);
    const createdId = res.body.id;
    console.log("ok — POST /todos (valid text, trims whitespace)");

    // the new todo shows up on a subsequent GET
    res = await request(port, "GET", "/todos");
    assert.strictEqual(res.body.todos.length, 1);
    assert.strictEqual(res.body.todos[0].id, createdId);
    console.log("ok — GET /todos includes newly created todo");

    // GET /todos/:id with an existing id -> 200, returns the todo itself
    res = await request(port, "GET", `/todos/${createdId}`);
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.id, createdId);
    assert.strictEqual(res.body.text, "Buy milk");
    console.log("ok — GET /todos/:id (existing) -> 200");

    // GET /todos/:id with a non-existent id -> 404
    res = await request(port, "GET", "/todos/does-not-exist");
    assert.strictEqual(res.status, 404);
    assert.ok(res.body.error);
    console.log("ok — GET /todos/:id (non-existent) -> 404");

    // POST /todos with missing text -> 400, nothing created
    res = await request(port, "POST", "/todos", {});
    assert.strictEqual(res.status, 400);
    assert.ok(res.body.error);
    console.log("ok — POST /todos (missing text) -> 400");

    // POST /todos with whitespace-only text -> 400
    res = await request(port, "POST", "/todos", { text: "   " });
    assert.strictEqual(res.status, 400);
    console.log("ok — POST /todos (whitespace-only text) -> 400");

    // POST /todos with non-string text -> 400
    res = await request(port, "POST", "/todos", { text: 123 });
    assert.strictEqual(res.status, 400);
    console.log("ok — POST /todos (non-string text) -> 400");

    // POST /todos with text over 500 chars -> 400
    res = await request(port, "POST", "/todos", { text: "x".repeat(501) });
    assert.strictEqual(res.status, 400);
    console.log("ok — POST /todos (text over 500 chars) -> 400");

    // still only the one todo created earlier
    res = await request(port, "GET", "/todos");
    assert.strictEqual(res.body.todos.length, 1);
    console.log("ok — rejected POSTs did not add to the store");

    // DELETE /todos/:id with an existing id -> success, removed from store
    res = await request(port, "DELETE", `/todos/${createdId}`);
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.deleted, true);
    assert.strictEqual(res.body.id, createdId);
    console.log("ok — DELETE /todos/:id (existing) -> 200");

    res = await request(port, "GET", "/todos");
    assert.deepStrictEqual(res.body.todos, []);
    console.log("ok — GET /todos no longer includes deleted todo");

    // DELETE /todos/:id with a non-existent id -> 404
    res = await request(port, "DELETE", "/todos/does-not-exist");
    assert.strictEqual(res.status, 404);
    assert.ok(res.body.error);
    console.log("ok — DELETE /todos/:id (non-existent) -> 404");
  } finally {
    server.close();
  }
});

function request(port, method, path, body) {
  return new Promise((resolve, reject) => {
    const payload = body !== undefined ? JSON.stringify(body) : undefined;
    const req = http.request(
      {
        host: "localhost",
        port,
        path,
        method,
        headers: payload
          ? { "Content-Type": "application/json", "Content-Length": Buffer.byteLength(payload) }
          : {},
      },
      (res) => {
        let data = "";
        res.on("data", (chunk) => (data += chunk));
        res.on("end", () => {
          try {
            resolve({ status: res.statusCode, body: data ? JSON.parse(data) : undefined });
          } catch (err) {
            reject(err);
          }
        });
      }
    );
    req.on("error", reject);
    if (payload) req.write(payload);
    req.end();
  });
}
