'use strict';
function createCompanyController(svc) {
  return {
    profile: () => ({ message: 'Company profile retrieved.', data: svc.profile() }),
    contacts: () => ({ message: 'Contact information retrieved.', data: svc.contacts() }),
    services: () => ({ message: 'Services retrieved.', data: svc.services() }),
    service: (ctx) => ({ message: 'Service retrieved.', data: svc.serviceBySlug(ctx.params.slug) }),
  };
}
module.exports = { createCompanyController };
