'use strict';
const { test, before, after, describe } = require('node:test');
const assert = require('node:assert/strict');
const { startTestServer, validAssessment, API_KEY } = require('./helpers');

let t;
before(async () => { t = await startTestServer(); });
after(() => t.close());
const auth = { 'X-API-Key': API_KEY };
const fields = (r) => r.json.errors.map((e) => e.field);

describe('POST /api/assessments', () => {
  test('201 + data tersimpan & dinormalisasi', async () => {
    const r = await t.call('POST', '/api/assessments', { body: validAssessment() });
    assert.equal(r.status, 201);
    assert.equal(r.json.success, true);
    const d = r.json.data;
    assert.match(d.reference, /^VYA-\d{8}-[0-9A-F]{6}$/);
    assert.equal(d.email, 'budi@example.co.id');           // lowercase
    assert.equal(d.status, 'new');
    assert.equal(d.privacy_consent, true);
    assert.equal(d.endpoint_count, 320);
    const row = t.db.prepare('SELECT * FROM assessments WHERE id = ?').get(d.id);
    assert.equal(row.company_name, 'PT Contoh Sejahtera');  // benar-benar persisten di DB
  });

  test('201 dengan field minimal (default site_count=1, package=not_sure)', async () => {
    const r = await t.call('POST', '/api/assessments', { body: {
      full_name: 'Siti Aminah', email: 'siti@contoh.id', company_name: 'CV Maju', industry: 'other',
      endpoint_count: '75', message: 'Mohon info paket yang cocok.', privacy_consent: true } });
    assert.equal(r.status, 201);
    assert.equal(r.json.data.site_count, 1);
    assert.equal(r.json.data.interested_package, 'not_sure');
    assert.equal(r.json.data.endpoint_count, 75);          // "75" -> 75
    assert.equal(r.json.data.phone, null);
  });

  test('422 body kosong {} -> semua field wajib dilaporkan', async () => {
    const r = await t.call('POST', '/api/assessments', { body: {} });
    assert.equal(r.status, 422);
    assert.equal(r.json.success, false);
    for (const f of ['full_name', 'email', 'company_name', 'industry', 'endpoint_count', 'message', 'privacy_consent']) {
      assert.ok(fields(r).includes(f), `missing error for ${f}`);
    }
  });

  const invalidCases = [
    ['email tidak valid', { email: 'budi@' }, 'email'],
    ['email tanpa domain TLD', { email: 'a@b' }, 'email'],
    ['nama terlalu pendek', { full_name: 'A' }, 'full_name'],
    ['nama bukan string', { full_name: 12345 }, 'full_name'],
    ['industri di luar katalog', { industry: 'crypto-mining' }, 'industry'],
    ['endpoint_count 0', { endpoint_count: 0 }, 'endpoint_count'],
    ['endpoint_count negatif', { endpoint_count: -5 }, 'endpoint_count'],
    ['endpoint_count desimal', { endpoint_count: 10.5 }, 'endpoint_count'],
    ['endpoint_count teks', { endpoint_count: 'banyak' }, 'endpoint_count'],
    ['endpoint_count terlalu besar', { endpoint_count: 5_000_000 }, 'endpoint_count'],
    ['paket tidak dikenal', { interested_package: 'platinum' }, 'interested_package'],
    ['deployment model tidak dikenal', { deployment_model: 'cloud-magic' }, 'deployment_model'],
    ['pesan terlalu pendek', { message: 'halo' }, 'message'],
    ['pesan terlalu panjang', { message: 'x'.repeat(2001) }, 'message'],
    ['telepon tidak valid', { phone: 'abc' }, 'phone'],
    ['consent false', { privacy_consent: false }, 'privacy_consent'],
    ['consent berupa string', { privacy_consent: 'true' }, 'privacy_consent'],
  ];
  for (const [name, patch, field] of invalidCases) {
    test(`422 ${name}`, async () => {
      const r = await t.call('POST', '/api/assessments', { body: validAssessment(patch) });
      assert.equal(r.status, 422);
      assert.ok(fields(r).includes(field), JSON.stringify(r.json.errors));
    });
  }

  test('422 tidak menyimpan apa pun ke DB', async () => {
    const before = t.db.prepare('SELECT COUNT(*) AS n FROM assessments').get().n;
    await t.call('POST', '/api/assessments', { body: validAssessment({ email: 'bad' }) });
    assert.equal(t.db.prepare('SELECT COUNT(*) AS n FROM assessments').get().n, before);
  });

  test('field tak dikenal diabaikan (tidak bisa menyuntik status/id)', async () => {
    const r = await t.call('POST', '/api/assessments', { body: validAssessment({ status: 'closed', id: 999, hacker: 'x' }) });
    assert.equal(r.status, 201);
    assert.equal(r.json.data.status, 'new');
    assert.notEqual(r.json.data.id, 999);
    assert.equal(r.json.data.hacker, undefined);
  });

  test('SQL injection disimpan sebagai teks biasa (parameterized query)', async () => {
    const evil = "Robert'); DROP TABLE assessments;--";
    const r = await t.call('POST', '/api/assessments', { body: validAssessment({ full_name: evil }) });
    assert.equal(r.status, 201);
    assert.equal(r.json.data.full_name, evil);
    assert.ok(t.db.prepare('SELECT COUNT(*) AS n FROM assessments').get().n > 0);
  });

  test('400 JSON rusak', async () => {
    const r = await t.call('POST', '/api/assessments', { raw: '{"full_name": ' });
    assert.equal(r.status, 400);
    assert.equal(r.json.success, false);
  });
  test('400 body kosong & body bukan object', async () => {
    assert.equal((await t.call('POST', '/api/assessments', { raw: '' })).status, 400);
    assert.equal((await t.call('POST', '/api/assessments', { raw: '[1,2]' })).status, 400);
    assert.equal((await t.call('POST', '/api/assessments', { raw: 'null' })).status, 400);
  });
  test('415 Content-Type bukan JSON', async () => {
    const r = await t.call('POST', '/api/assessments', { raw: 'a=b', headers: { 'Content-Type': 'text/plain' } });
    assert.equal(r.status, 415);
  });
  test('413 payload melebihi batas', async () => {
    const r = await t.call('POST', '/api/assessments', { body: validAssessment({ message: 'x'.repeat(6000) }) });
    assert.equal(r.status, 413);
  });
});

describe('GET /api/assessments*', () => {
  test('401 tanpa / dengan API key salah', async () => {
    assert.equal((await t.call('GET', '/api/assessments')).status, 401);
    assert.equal((await t.call('GET', '/api/assessments', { headers: { 'X-API-Key': 'salah' } })).status, 401);
    assert.equal((await t.call('GET', '/api/assessments/1')).status, 401);
  });

  test('200 list dengan pagination + filter + search', async () => {
    const all = await t.call('GET', '/api/assessments?per_page=2&page=1', { headers: auth });
    assert.equal(all.status, 200);
    assert.equal(all.json.data.length, 2);
    assert.ok(all.json.meta.total >= 3);
    assert.equal(all.json.meta.per_page, 2);
    const filtered = await t.call('GET', '/api/assessments?industry=other', { headers: auth });
    assert.ok(filtered.json.data.every((x) => x.industry === 'other'));
    const found = await t.call('GET', '/api/assessments?search=Contoh', { headers: auth });
    assert.ok(found.json.data.length >= 1);
    const wildcard = await t.call('GET', '/api/assessments?search=%25', { headers: auth });   // "%" harus literal
    assert.equal(wildcard.json.data.length, 0);
  });

  test('422 query tidak valid', async () => {
    assert.equal((await t.call('GET', '/api/assessments?page=0', { headers: auth })).status, 422);
    assert.equal((await t.call('GET', '/api/assessments?per_page=1000', { headers: auth })).status, 422);
    assert.equal((await t.call('GET', '/api/assessments?status=weird', { headers: auth })).status, 422);
  });

  test('GET /:id -> 200, 404, 422', async () => {
    const created = (await t.call('POST', '/api/assessments', { body: validAssessment() })).json.data;
    const ok = await t.call('GET', `/api/assessments/${created.id}`, { headers: auth });
    assert.equal(ok.status, 200);
    assert.equal(ok.json.data.reference, created.reference);
    assert.equal((await t.call('GET', '/api/assessments/999999', { headers: auth })).status, 404);
    assert.equal((await t.call('GET', '/api/assessments/abc', { headers: auth })).status, 422);
  });

  test('GET /options publik & tidak bentrok dengan /:id', async () => {
    const r = await t.call('GET', '/api/assessments/options');
    assert.equal(r.status, 200);
    assert.ok(r.json.data.fields.industry.includes('manufacturing-industrial'));
    assert.ok(r.json.data.fields.interested_package.includes('sovereign'));
    assert.equal(r.json.data.scope.length, 4);
  });

  test('fail-closed bila ADMIN_API_KEY tidak diset', async () => {
    const nokey = await startTestServer({ adminApiKey: '' });
    try {
      assert.equal((await nokey.call('GET', '/api/assessments', { headers: { 'X-API-Key': '' } })).status, 401);
    } finally { await nokey.close(); }
  });
});

describe('Rate limit', () => {
  test('429 setelah melewati batas', async () => {
    const limited = await startTestServer({ rateLimit: { windowMs: 60000, max: 2 } });
    try {
      const statuses = [];
      for (let i = 0; i < 4; i++) statuses.push((await limited.call('POST', '/api/assessments', { body: validAssessment() })).status);
      assert.deepEqual(statuses, [201, 201, 429, 429]);
    } finally { await limited.close(); }
  });
});
