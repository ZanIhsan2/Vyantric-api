'use strict';
const { NotFound } = require('../core/errors');

function createIndustryService(repo) {
  const withScenarios = (industries, scenarios) =>
    industries.map((i) => ({ ...i, scenarios: scenarios.filter((s) => s.industry === i.slug) }));
  return {
    list: () => ({
      industries: withScenarios(repo.industries(), repo.scenarios()),
      ideal_client: repo.companyProfile().ideal_client,
    }),
    bySlug(slug) {
      const i = repo.industryBySlug(slug);
      if (!i) throw new NotFound(`Industry "${slug}" not found.`);
      return withScenarios([i], repo.scenarios())[0];
    },
    scenarios: () => repo.scenarios(),
  };
}
module.exports = { createIndustryService };
