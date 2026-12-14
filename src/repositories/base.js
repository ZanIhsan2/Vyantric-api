'use strict';
const all = (db, sql, ...params) => db.prepare(sql).all(...params).map((r) => ({ ...r }));
const one = (db, sql, ...params) => { const r = db.prepare(sql).get(...params); return r ? { ...r } : null; };
const parseJson = (v) => (typeof v === 'string' ? JSON.parse(v) : v);
module.exports = { all, one, parseJson };
