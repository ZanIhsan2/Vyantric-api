'use strict';
const { NotFound } = require('../core/errors');

function createCompanyService(repo) {
  return {
    profile: () => ({
      ...repo.companyProfile(),
      pillars: repo.pillars(),
      differentiators: repo.differentiators(),
      contacts: repo.contacts(),
    }),
    contacts: () => repo.contacts(),
    services: () => repo.services(),
    serviceBySlug(slug) {
      const s = repo.serviceBySlug(slug);
      if (!s) throw new NotFound(`Service "${slug}" not found.`);
      return s;
    },
  };
}
module.exports = { createCompanyService };
