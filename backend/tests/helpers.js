'use strict';
const http = require('node:http');
const { openDatabase } = require('../src/config/database');
const { migrate } = require('../src/db/migrate');
const { seed } = require('../src/seeders');
const { createApp } = require('../src/app');

const API_KEY = 'test-key';

async function startTestServer(overrides = {}) {
  const db = openDatabase(':memory:');
  migrate(db);
  seed(db);
  const config = {
    env: 'test', corsOrigin: '*', adminApiKey: API_KEY, bodyLimitBytes: 4096,
    rateLimit: { windowMs: 60000, max: 1000 }, ...overrides,
  };
  const server = http.createServer(createApp({ db, config, logger: { log() {}, error() {} } }));
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  const call = async (method, path, { body, headers = {}, raw } = {}) => {
    const res = await fetch(base + path, {
      method,
      headers: { ...(body !== undefined || raw !== undefined ? { 'Content-Type': 'application/json' } : {}), ...headers },
      body: raw !== undefined ? raw : body !== undefined ? JSON.stringify(body) : undefined,
    });
    return { status: res.status, headers: res.headers, json: await res.json() };
  };
  return { db, call, close: () => new Promise((r) => server.close(() => { db.close(); r(); })) };
}

const validAssessment = (extra = {}) => ({
  full_name: 'Budi Santoso', email: 'Budi@Example.co.id', phone: '+62 812 1111 2222',
  company_name: 'PT Contoh Sejahtera', job_title: 'IT Manager', industry: 'financial-services',
  endpoint_count: 320, site_count: 2, interested_package: 'pro', deployment_model: 'hybrid-soc',
  message: 'Kami ingin menjadwalkan Cyber Resilience Assessment untuk 2 lokasi.', privacy_consent: true, ...extra,
});

module.exports = { startTestServer, validAssessment, API_KEY };
