"use strict";
const http = require("node:http");
const config = require("./config");
const { openDatabase } = require("./config/database");
const { migrate } = require("./db/migrate");
const { createApp } = require("./create-app");

const db = openDatabase(config.dbPath);
migrate(db);
if (db.prepare("SELECT COUNT(*) AS n FROM packages").get().n === 0) {
  console.warn(
    '[warn] Catalog is empty. Run "npm run seed" to load Vyantric data.',
  );
}
if (!config.adminApiKey)
  console.warn(
    "[warn] ADMIN_API_KEY is not set: GET /api/assessments* will reject every request.",
  );

const server = http.createServer(createApp({ db, config }));
server.listen(config.port, config.host, () => {
  console.log(
    `Vyantric API listening on http://localhost:${config.port}/api  (env: ${config.env})`,
  );
});

function shutdown(signal) {
  console.log(`${signal} received, shutting down...`);
  server.close(() => {
    db.close();
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 5000).unref();
}
process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
