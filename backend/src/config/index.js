'use strict';
const path = require('node:path');

const root = path.resolve(__dirname, '..', '..');
const int = (value, fallback) => {
  const n = Number.parseInt(value, 10);
  return Number.isFinite(n) ? n : fallback;
};

module.exports = {
  root,
  env: process.env.NODE_ENV || 'development',
  port: int(process.env.PORT, 3000),
  host: process.env.HOST || '0.0.0.0',
  dbPath: process.env.DB_PATH === ':memory:' ? ':memory:' : path.resolve(root, process.env.DB_PATH || 'data/vyantric.db'),
  corsOrigin: process.env.CORS_ORIGIN || '*',
  adminApiKey: process.env.ADMIN_API_KEY || '',
  bodyLimitBytes: int(process.env.BODY_LIMIT_BYTES, 102400),
  rateLimit: {
    windowMs: int(process.env.RATE_LIMIT_WINDOW_MS, 60000),
    max: int(process.env.RATE_LIMIT_MAX, 20),
  },
};
