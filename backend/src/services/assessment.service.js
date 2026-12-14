'use strict';
const { NotFound, ValidationError } = require('../core/errors');
const { validateAssessment, validateListQuery, STATUSES } = require('../validators/assessment.validator');

function createAssessmentService({ catalog, repo }) {
  // Enum selalu diambil dari katalog DB agar form tidak pernah menyimpang dari data resmi.
  const allowed = () => ({
    industries: [...catalog.industries().map((i) => i.slug), 'other'],
    packages: [...catalog.packages().map((p) => p.slug), 'not_sure'],
    deploymentModels: catalog.deploymentModels().map((m) => m.slug),
  });

  return {
    options() {
      const a = allowed();
      return {
        duration: '2 weeks',
        description: catalog.note('assessment'),
        scope: catalog.assessmentScopeSteps(),
        fields: {
          industry: a.industries,
          interested_package: a.packages,
          deployment_model: a.deploymentModels,
          endpoint_count: { min: 1, max: 1_000_000 },
          site_count: { min: 1, max: 1_000, default: 1 },
          message: { min_length: 10, max_length: 2000 },
        },
        statuses: STATUSES,
      };
    },

    create(body) {
      const { value, errors } = validateAssessment(body, allowed());
      if (errors.length) throw new ValidationError(errors);
      return repo.create(value);
    },

    list(query) {
      const { value, errors } = validateListQuery(query, allowed());
      if (errors.length) throw new ValidationError(errors, 'Invalid query parameters.');
      const { total, rows } = repo.list(value);
      return {
        rows,
        meta: { page: value.page, per_page: value.perPage, total, total_pages: Math.max(1, Math.ceil(total / value.perPage)) },
      };
    },

    get(idParam) {
      const id = /^\d+$/.test(idParam) ? Number(idParam) : NaN;
      if (!Number.isSafeInteger(id)) throw new ValidationError([{ field: 'id', message: 'id must be a positive integer.' }], 'Invalid path parameter.');
      const row = repo.findById(id);
      if (!row) throw new NotFound(`Assessment ${id} not found.`);
      return row;
    },
  };
}
module.exports = { createAssessmentService };
