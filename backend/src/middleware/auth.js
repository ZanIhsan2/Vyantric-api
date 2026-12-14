'use strict';
const crypto = require('node:crypto');
const { Unauthorized } = require('../core/errors');

/** Lindungi endpoint internal (berisi data pribadi) dengan header X-API-Key. Fail-closed bila key tidak dikonfigurasi. */
function requireApiKey(config) {
  return async (ctx) => {
    const provided = String(ctx.req.headers['x-api-key'] || '');
    const expected = String(config.adminApiKey || '');
    const a = crypto.createHash('sha256').update(provided).digest();
    const b = crypto.createHash('sha256').update(expected).digest();
    if (!expected || !crypto.timingSafeEqual(a, b)) {
      throw new Unauthorized('A valid X-API-Key header is required.');
    }
  };
}

module.exports = { requireApiKey };
