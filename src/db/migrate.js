'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { transaction } = require('../config/database');

const MIGRATIONS_DIR = path.join(__dirname, 'migrations');

/** Terapkan semua file .sql yang belum tercatat di schema_migrations (idempotent). */
function migrate(db, logger = null) {
  db.exec(`CREATE TABLE IF NOT EXISTS schema_migrations (
    name TEXT PRIMARY KEY, applied_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')))`);
  const done = new Set(db.prepare('SELECT name FROM schema_migrations').all().map((r) => r.name));
  const files = fs.readdirSync(MIGRATIONS_DIR).filter((f) => f.endsWith('.sql')).sort();
  const applied = [];
  for (const file of files) {
    if (done.has(file)) continue;
    const sql = fs.readFileSync(path.join(MIGRATIONS_DIR, file), 'utf8');
    transaction(db, () => {
      db.exec(sql);
      db.prepare('INSERT INTO schema_migrations (name) VALUES (?)').run(file);
    });
    applied.push(file);
    if (logger) logger.log(`  applied ${file}`);
  }
  return applied;
}

module.exports = { migrate };

if (require.main === module) {
  const config = require('../config');
  const { openDatabase } = require('../config/database');
  const db = openDatabase(config.dbPath);
  const applied = migrate(db, console);
  console.log(applied.length ? `Migrations applied: ${applied.length}` : 'Database already up to date.');
  db.close();
}
