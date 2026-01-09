const { createApp } = require("./app");
const { createDatastores } = require("./storage/datastores");

const port = Number(process.env.PORT || 3000);
const dataDir = process.env.DATA_DIR || "data";
const jwtSecret = process.env.JWT_SECRET || "dev-secret";

const datastores = createDatastores({ inMemory: false, dataDir });
const app = createApp({ datastores, jwtSecret });

app.listen(port, () => {
  process.stdout.write(`Server listening on http://localhost:${port}\n`);
});

