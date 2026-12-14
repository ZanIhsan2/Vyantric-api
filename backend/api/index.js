"use strict";

const config = require("../src/config");
const { openDatabase } = require("../src/config/database");
const { migrate } = require("../src/db/migrate");
const { seed } = require("../src/seeders");
const { createApp } = require("../src/create-app");

let cachedHandler = null;

function getHandler() {
  if (cachedHandler) {
    return cachedHandler;
  }

  const db = openDatabase(":memory:");
  migrate(db);

  const count = db.prepare("SELECT COUNT(*) AS n FROM packages").get();
  if (!count || count.n === 0) {
    seed(db);
  }

  cachedHandler = createApp({ db, config });
  return cachedHandler;
}

module.exports = async function handler(req, res) {
  const url = new URL(req.url, "http://localhost");
  const originalPath = url.searchParams.get("__vercel_path");

  if (originalPath) {
    url.searchParams.delete("__vercel_path");
    req.url = `${originalPath}${url.search}`;
  }

  const appHandler = getHandler();
  return appHandler(req, res);
};
