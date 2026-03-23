const { createDb, dbPath } = require("./db");
const createApp = require("./app");
const logger = require("./logger");

const PORT = process.env.PORT || 3001;
const db = createDb(dbPath);
const app = createApp(db);

app.listen(PORT, () => {
  logger.info(`Server running on port ${PORT}`);
});
