'use strict';
function createIndustryController(svc) {
  return {
    list: () => ({ message: 'Industries retrieved.', data: svc.list() }),
    show: (ctx) => ({ message: 'Industry retrieved.', data: svc.bySlug(ctx.params.slug) }),
    scenarios: () => ({ message: 'Industry scenarios retrieved.', data: svc.scenarios() }),
  };
}
module.exports = { createIndustryController };
