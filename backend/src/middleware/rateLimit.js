'use strict';
const { TooManyRequests } = require('../core/errors');

/** Rate limiter fixed-window in-memory per IP (cukup untuk single instance). */
function rateLimit({ windowMs, max }) {
  const hits = new Map();
  return async (ctx) => {
    const now = Date.now();
    const key = ctx.ip || 'unknown';
    let entry = hits.get(key);
    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + windowMs };
      hits.set(key, entry);
    }
    entry.count += 1;
    ctx.res.setHeader('X-RateLimit-Limit', String(max));
    ctx.res.setHeader('X-RateLimit-Remaining', String(Math.max(0, max - entry.count)));
    if (entry.count > max) {
      ctx.res.setHeader('Retry-After', String(Math.ceil((entry.resetAt - now) / 1000)));
      throw new TooManyRequests();
    }
    if (hits.size > 5000) for (const [k, v] of hits) if (v.resetAt <= now) hits.delete(k);
  };
}

module.exports = { rateLimit };
