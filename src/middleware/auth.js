const jwt = require("jsonwebtoken");
const { createHttpError } = require("../utils/httpErrors");

function requireAuth({ jwtSecret }) {
  return (req, res, next) => {
    const header = req.headers.authorization;
    if (!header || typeof header !== "string" || !header.startsWith("Bearer ")) {
      return next(createHttpError(401, "Missing bearer token"));
    }

    const token = header.slice("Bearer ".length);

    try {
      const payload = jwt.verify(token, jwtSecret);
      req.user = { id: payload.sub, email: payload.email };
      return next();
    } catch (e) {
      return next(createHttpError(401, "Invalid token"));
    }
  };
}

module.exports = { requireAuth };

