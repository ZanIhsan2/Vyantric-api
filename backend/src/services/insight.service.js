'use strict';

function createInsightService(repo) {
  const frameworks = () => repo.frameworks();
  return {
    narrative: () => ({
      the_shift: repo.insights('shift'),
      attack_surface: repo.insights('attack_surface'),
      the_stakes: { statistics: repo.statistics(), note: repo.note('benchmarks') },
      the_cost: repo.insights('cost'),
      the_gap: repo.insights('gap'),
    }),
    frameworks: () => ({
      security_governance: frameworks().filter((f) => f.group === 'security_governance'),
      threat_data_sector: frameworks().filter((f) => f.group === 'threat_data_sector'),
    }),
    frameworkNote: () => repo.note('compliance'),
    frameworkMappings: () => repo.frameworkMappings(),
    frameworkMappingNote: () => repo.note('framework_mapping'),
  };
}
module.exports = { createInsightService };
