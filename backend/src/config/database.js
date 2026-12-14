'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

function openDatabase(file = ':memory:') {
  const isMemory = !file || file === ':memory:';
  if (!isMemory) {
    fs.mkdirSync(path.dirname(file), { recursive: true });
  }

  const db = new DatabaseSync(isMemory ? ':memory:' : file);
  db.exec('PRAGMA foreign_keys = ON;');

  if (!isMemory) {
    db.exec('PRAGMA journal_mode = WAL;');
  }

  return db;
}

/** Jalankan fn di dalam transaksi; rollback otomatis jika terjadi error. */
function transaction(db, fn) {
  db.exec('BEGIN');
  try {
    const result = fn();
    db.exec('COMMIT');
    return result;
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

module.exports = { openDatabase, transaction };