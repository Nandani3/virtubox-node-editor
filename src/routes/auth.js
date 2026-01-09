const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { createHttpError } = require("../utils/httpErrors");
const { isValidEmail } = require("../utils/validation");

function createAuthRouter({ users, jwtSecret }) {
  const router = express.Router();

  router.post("/signup", async (req, res, next) => {
    try {
      const { email, password } = req.body || {};

      if (!isValidEmail(email)) throw createHttpError(400, "Invalid email");
      if (typeof password !== "string" || password.length < 8) {
        throw createHttpError(400, "Password must be at least 8 characters");
      }

      const passwordHash = await bcrypt.hash(password, 10);

      const user = await users.insert({
        email: email.toLowerCase(),
        passwordHash,
        createdAt: new Date().toISOString()
      });

      const token = jwt.sign(
        { email: user.email },
        jwtSecret,
        { subject: user._id, expiresIn: "7d" }
      );

      res.status(201).json({ user: { id: user._id, email: user.email }, token });
    } catch (err) {
      if (err && err.errorType === "uniqueViolated") {
        return next(createHttpError(409, "Email already in use"));
      }
      return next(err);
    }
  });

  router.post("/login", async (req, res, next) => {
    try {
      const { email, password } = req.body || {};

      if (!isValidEmail(email)) throw createHttpError(400, "Invalid email");
      if (typeof password !== "string") throw createHttpError(400, "Invalid password");

      const user = await users.findOne({ email: email.toLowerCase() });
      if (!user) throw createHttpError(401, "Invalid credentials");

      const ok = await bcrypt.compare(password, user.passwordHash);
      if (!ok) throw createHttpError(401, "Invalid credentials");

      const token = jwt.sign(
        { email: user.email },
        jwtSecret,
        { subject: user._id, expiresIn: "7d" }
      );

      res.json({ user: { id: user._id, email: user.email }, token });
    } catch (err) {
      return next(err);
    }
  });

  return router;
}

module.exports = { createAuthRouter };

