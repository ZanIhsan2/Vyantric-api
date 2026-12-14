'use strict';

class Router {
  constructor() { this.routes = []; }

  add(method, path, handler, middlewares = []) {
    const keys = [];
    const pattern = path.replace(/:([A-Za-z_]+)/g, (_, key) => { keys.push(key); return '([^/]+)'; });
    this.routes.push({ method, path, re: new RegExp(`^${pattern}$`), keys, handler, middlewares });
    return this;
  }
  get(path, handler, middlewares) { return this.add('GET', path, handler, middlewares); }
  post(path, handler, middlewares) { return this.add('POST', path, handler, middlewares); }

  /** @returns {{route, params}|{allowed:string[]}|{notFound:true}} */
  match(method, pathname) {
    const allowed = new Set();
    for (const route of this.routes) {
      const m = route.re.exec(pathname);
      if (!m) continue;
      if (route.method !== method) { allowed.add(route.method); continue; }
      const params = {};
      route.keys.forEach((key, i) => { params[key] = decodeURIComponent(m[i + 1]); });
      return { route, params };
    }
    return allowed.size ? { allowed: [...allowed] } : { notFound: true };
  }
}

module.exports = { Router };
