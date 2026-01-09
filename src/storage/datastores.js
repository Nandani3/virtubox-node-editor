const path = require("path");
const fs = require("fs");
const Datastore = require("nedb-promises");

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function createDatastores({ inMemory, dataDir }) {
  if (inMemory) {
    const users = Datastore.create({ inMemoryOnly: true });
    const items = Datastore.create({ inMemoryOnly: true });

    users.ensureIndex({ fieldName: "email", unique: true });
    items.ensureIndex({ fieldName: "userId" });

    return { users, items };
  }

  ensureDir(dataDir);

  const users = Datastore.create({
    filename: path.join(dataDir, "users.db"),
    autoload: true
  });
  const items = Datastore.create({
    filename: path.join(dataDir, "items.db"),
    autoload: true
  });

  users.ensureIndex({ fieldName: "email", unique: true });
  items.ensureIndex({ fieldName: "userId" });

  return { users, items };
}

module.exports = { createDatastores };
