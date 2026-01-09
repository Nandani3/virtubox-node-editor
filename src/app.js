const express = require("express");
const path = require("path");
const { createAuthRouter } = require("./routes/auth");
const { createItemsRouter } = require("./routes/items");

function createApp({ datastores, jwtSecret }) {
  const app = express();

  app.use(express.json());
  app.use(express.static(path.join(__dirname, "../public")));

  app.get("/health", (req, res) => {
    res.json({ ok: true });
  });

  app.use("/auth", createAuthRouter({ users: datastores.users, jwtSecret }));
  app.use("/items", createItemsRouter({ items: datastores.items, jwtSecret }));

  app.use((req, res) => {
    res.status(404).json({ error: { message: "Not found" } });
  });

  app.use((err, req, res, next) => {
    const status = Number(err.status || 500);
    res.status(status).json({ error: { message: err.message || "Server error" } });
  });

  return app;
}

module.exports = { createApp };

