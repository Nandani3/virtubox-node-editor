function isValidEmail(email) {
  if (typeof email !== "string") return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function assertNonEmptyString(value, message) {
  if (typeof value !== "string" || value.trim().length === 0) {
    const err = new Error(message);
    err.status = 400;
    throw err;
  }
}

function assertMaxLength(value, max, message) {
  if (typeof value === "string" && value.length > max) {
    const err = new Error(message);
    err.status = 400;
    throw err;
  }
}

module.exports = {
  isValidEmail,
  assertNonEmptyString,
  assertMaxLength
};

