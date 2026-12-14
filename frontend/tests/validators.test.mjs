import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

// Verifikasi bahwa konstanta regex & batas di src/utils/validators.ts identik dengan vyantric-api
const validatorTs = fs.readFileSync(
  path.resolve(process.cwd(), 'src/utils/validators.ts'),
  'utf8',
);

const EMAIL_RE = /^[A-Za-z0-9._%+'-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;
const PHONE_RE = /^\+?[0-9][0-9\s\-().]{5,19}$/;

test('validators.ts defines identical EMAIL_RE and PHONE_RE patterns as vyantric-api', () => {
  assert.match(validatorTs, /EMAIL_RE = \/\^\[A-Za-z0-9\._%\+'-\]\+@\[A-Za-z0-9-\]\+\(\\\.\[A-Za-z0-9-\]\+\)\*\\\.\[A-Za-z\]\{2,\}\$\//);
  assert.match(validatorTs, /PHONE_RE = \/\^\\\+\?\[0-9\]\[0-9\\s\\-\(\)\.\]{5,19\}\$\//);
  assert.match(validatorTs, /MAX_ENDPOINTS:\s*1_000_000/);
  assert.match(validatorTs, /MAX_SITES:\s*1_000/);
  assert.match(validatorTs, /MESSAGE_MIN:\s*10/);
  assert.match(validatorTs, /MESSAGE_MAX:\s*2000/);
});

test('EMAIL_RE accepts valid corporate emails and rejects malformed ones', () => {
  assert.equal(EMAIL_RE.test('budi@contoh.co.id'), true);
  assert.equal(EMAIL_RE.test('alex+soc@vyantric.com'), true);
  assert.equal(EMAIL_RE.test('bukan-email'), false);
  assert.equal(EMAIL_RE.test('user@localhost'), false);
});

test('PHONE_RE accepts Indonesian/international formats and rejects short/invalid strings', () => {
  assert.equal(PHONE_RE.test('+62 812 9655 6868'), true);
  assert.equal(PHONE_RE.test('021 555-0192'), true);
  assert.equal(PHONE_RE.test('12345'), false);
  assert.equal(PHONE_RE.test('abc-def'), false);
});
