'use strict';
const { BadRequest, PayloadTooLarge, UnsupportedMediaType } = require('./errors');

/** Envelope konsisten: { success, message, data, meta? } atau { success:false, message, errors } */
const successBody = (message, data, meta) => {
  const body = { success: true, message, data: data === undefined ? null : data };
  if (meta !== undefined) body.meta = meta;
  return body;
};
const errorBody = (message, errors = []) => ({ success: false, message, errors });

function sendJson(res, status, body, headers = {}) {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(payload),
    ...headers,
  });
  res.end(payload);
}

async function readJsonBody(req, limitBytes) {
  const type = String(req.headers['content-type'] || '').toLowerCase();
  if (!type.includes('application/json')) throw new UnsupportedMediaType();

  const declared = Number.parseInt(req.headers['content-length'] || '0', 10);
  if (declared > limitBytes) throw new PayloadTooLarge();

  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > limitBytes) throw new PayloadTooLarge();
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) throw new BadRequest('Request body is required.');

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new BadRequest('Malformed JSON in request body.');
  }
  if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new BadRequest('Request body must be a JSON object.');
  }
  return parsed;
}

module.exports = { successBody, errorBody, sendJson, readJsonBody };
