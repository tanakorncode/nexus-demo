const express = require("express");

const app = express();

app.get("/", (req, res) => {
  res.json({ message: "nexus-demo — sandbox for the nexus-pick-up-task flow" });
});

app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

if (require.main === module) {
  const port = process.env.PORT || 3001;
  app.listen(port, () => console.log(`nexus-demo listening on ${port}`));
}

module.exports = app;
