'use strict';
const { buildRouter } = require('./routes');
const { readJsonBody, sendJson, successBody, errorBody } = require('./core/http');
const { AppError, NotFound, BadRequest } = require('./core/errors');

const BODY_METHODS = new Set(['POST', 'PUT', 'PATCH']);

function getClientIp(req) {
  const forwardedFor = req.headers?.['x-forwarded-for'];
  if (typeof forwardedFor === 'string' && forwardedFor.trim().length > 0) {
    const firstIp = forwardedFor.split(',')[0].trim();
    if (firstIp) return firstIp;
  }
  if (Array.isArray(forwardedFor) && forwardedFor.length > 0) {
    const firstIp = String(forwardedFor[0]).split(',')[0].trim();
    if (firstIp) return firstIp;
  }
  return req.socket?.remoteAddress || 'unknown';
}

function createApp({ db, config, logger = console }) {
  const router = buildRouter({ db, config });

  return async function handle(req, res) {
    const started = Date.now();
    try {
      res.setHeader('Access-Control-Allow-Origin', config.corsOrigin);
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-API-Key');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Cache-Control', 'no-store');

      if (req.method === 'OPTIONS') {
        res.writeHead(204, { 'Access-Control-Max-Age': '600' });
        return res.end();
      }

      const url = new URL(req.url, 'http://localhost');
      const pathname = url.pathname.length > 1 ? url.pathname.replace(/\/+$/, '') : url.pathname;

      let match;
      try { match = router.match(req.method, pathname); } catch { throw new BadRequest('Malformed URL encoding.'); }
      if (match.notFound) throw new NotFound(`Endpoint ${req.method} ${pathname} not found.`);
      if (match.allowed) {
        res.setHeader('Allow', match.allowed.join(', '));
        throw new AppError(405, `Method ${req.method} not allowed on ${pathname}.`);
      }

      const ctx = {
        req, res, config,
        ip: getClientIp(req),
        params: match.params,
        query: Object.fromEntries(url.searchParams),
        body: undefined,
      };
      for (const mw of match.route.middlewares) await mw(ctx);
      if (BODY_METHODS.has(req.method)) ctx.body = await readJsonBody(req, config.bodyLimitBytes);

      const result = await match.route.handler(ctx);
      sendJson(res, result.status || 200, successBody(result.message, result.data, result.meta));
    } catch (err) {
      if (err instanceof AppError) {
        const headers = err.status === 413 ? { Connection: 'close' } : {};
        sendJson(res, err.status, errorBody(err.message, err.errors), headers);
      } else {
        logger.error('[unhandled]', err);
        sendJson(res, 500, errorBody('Internal server error.', []));
      }
    } finally {
      if (config.env !== 'test') logger.log(`${req.method} ${req.url} -> ${res.statusCode} (${Date.now() - started}ms)`);
    }
  };
}

module.exports = { createApp };