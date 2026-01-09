const express = require("express");
const { requireAuth } = require("../middleware/auth");
const { createHttpError } = require("../utils/httpErrors");
const { assertNonEmptyString, assertMaxLength } = require("../utils/validation");

function createItemsRouter({ items, jwtSecret }) {
  const router = express.Router();

  router.use(requireAuth({ jwtSecret }));

  router.get("/", async (req, res, next) => {
    try {
      const docs = await items.find({ userId: req.user.id }).sort({ createdAt: -1 });
      res.json({ items: docs.map(toItemDto) });
    } catch (err) {
      next(err);
    }
  });

  router.post("/", async (req, res, next) => {
    try {
      const { title, content } = req.body || {};

      assertNonEmptyString(title, "Title is required");
      assertMaxLength(title, 100, "Title must be at most 100 characters");
      assertMaxLength(content, 2000, "Content must be at most 2000 characters");

      const created = await items.insert({
        userId: req.user.id,
        title: title.trim(),
        content: typeof content === "string" ? content : "",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });

      res.status(201).json({ item: toItemDto(created) });
    } catch (err) {
      next(err);
    }
  });

  router.put("/:id", async (req, res, next) => {
    try {
      const itemId = req.params.id;
      const existing = await items.findOne({ _id: itemId, userId: req.user.id });
      if (!existing) throw createHttpError(404, "Item not found");

      const { title, content } = req.body || {};

      if (title !== undefined) {
        assertNonEmptyString(title, "Title is required");
        assertMaxLength(title, 100, "Title must be at most 100 characters");
      }
      if (content !== undefined) {
        assertMaxLength(content, 2000, "Content must be at most 2000 characters");
      }

      const update = {
        updatedAt: new Date().toISOString()
      };

      if (title !== undefined) update.title = title.trim();
      if (content !== undefined) update.content = typeof content === "string" ? content : "";

      const count = await items.update({ _id: itemId, userId: req.user.id }, { $set: update });
      if (count !== 1) throw createHttpError(500, "Failed to update item");

      const updated = await items.findOne({ _id: itemId, userId: req.user.id });
      res.json({ item: toItemDto(updated) });
    } catch (err) {
      next(err);
    }
  });

  router.delete("/:id", async (req, res, next) => {
    try {
      const itemId = req.params.id;
      const count = await items.remove({ _id: itemId, userId: req.user.id }, {});
      if (count !== 1) throw createHttpError(404, "Item not found");
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  });

  return router;
}

function toItemDto(doc) {
  return {
    id: doc._id,
    title: doc.title,
    content: doc.content,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt
  };
}

module.exports = { createItemsRouter };

