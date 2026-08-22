const assert = require("assert");
const http = require("http");
const app = require("./server");

const server = app.listen(0, async () => {
  const { port } = server.address();

  try {
    const body = await get(port, "/");
    assert.strictEqual(body.message, "nexus-demo — sandbox for the nexus-pick-up-task flow");
    console.log("ok — GET /");

    const health = await get(port, "/health");
    assert.strictEqual(health.status, "ok");
    console.log("ok — GET /health");
  } finally {
    server.close();
  }
});

function get(port, path) {
  return new Promise((resolve, reject) => {
    http.get(`http://localhost:${port}${path}`, (res) => {
      let data = "";
      res.on("data", (chunk) => (data += chunk));
      res.on("end", () => {
        try {
          resolve(JSON.parse(data));
        } catch (err) {
          reject(err);
        }
      });
    }).on("error", reject);
  });
}
