const express = require("express");
const crypto = require("crypto");

const app = express();

// Permissive CORS for local dev — lets a statically-served/opened frontend
// (different origin/port, or a file:// page) call this API. ASSUMPTION per
// PROJEC-5: revisit before any production use.
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Methods", "GET,POST,DELETE,OPTIONS");
  res.header("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }
  next();
});

app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "nexus-demo — sandbox for the nexus-pick-up-task flow" });
});

app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

// In-memory todo store (PROJEC-5) — resets whenever the process restarts.
let todos = [];

const MAX_TEXT_LENGTH = 500;

app.get("/todos", (req, res) => {
  res.status(200).json({ todos });
});

app.get("/todos/:id", (req, res) => {
  const todo = todos.find((todo) => todo.id === req.params.id);

  if (!todo) {
    return res.status(404).json({ error: "todo not found" });
  }

  res.status(200).json(todo);
});

app.post("/todos", (req, res) => {
  const { text } = req.body || {};

  if (typeof text !== "string" || text.trim().length === 0) {
    return res.status(400).json({ error: "text is required and must be a non-empty string" });
  }

  const trimmed = text.trim();
  if (trimmed.length > MAX_TEXT_LENGTH) {
    return res.status(400).json({ error: `text must be ${MAX_TEXT_LENGTH} characters or fewer` });
  }

  const todo = {
    id: crypto.randomUUID(),
    text: trimmed,
    createdAt: new Date().toISOString(),
  };
  todos.push(todo);

  res.status(201).json(todo);
});

app.delete("/todos/:id", (req, res) => {
  const index = todos.findIndex((todo) => todo.id === req.params.id);

  if (index === -1) {
    return res.status(404).json({ error: "todo not found" });
  }

  const [deleted] = todos.splice(index, 1);
  res.status(200).json({ deleted: true, id: deleted.id });
});

// Malformed JSON bodies land here (express.json() throws a SyntaxError).
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed" || err instanceof SyntaxError) {
    return res.status(400).json({ error: "malformed JSON body" });
  }
  console.error(err);
  res.status(500).json({ error: "internal server error" });
});

if (require.main === module) {
  const port = process.env.PORT || 3001;
  app.listen(port, () => console.log(`nexus-demo listening on ${port}`));
}

module.exports = app;
