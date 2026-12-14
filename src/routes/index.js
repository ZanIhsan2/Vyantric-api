'use strict';
const { Router } = require('../core/router');
const { requireApiKey } = require('../middleware/auth');
const { rateLimit } = require('../middleware/rateLimit');

const { createCatalogRepository } = require('../repositories/catalog.repository');
const { createAssessmentRepository } = require('../repositories/assessment.repository');
const { createCompanyService } = require('../services/company.service');
const { createInsightService } = require('../services/insight.service');
const { createOfferingService } = require('../services/offering.service');
const { createOperationsService } = require('../services/operations.service');
const { createIndustryService } = require('../services/industry.service');
const { createAssessmentService } = require('../services/assessment.service');
const { createCompanyController } = require('../controllers/company.controller');
const { createInsightController } = require('../controllers/insight.controller');
const { createOfferingController } = require('../controllers/offering.controller');
const { createOperationsController } = require('../controllers/operations.controller');
const { createIndustryController } = require('../controllers/industry.controller');
const { createAssessmentController } = require('../controllers/assessment.controller');
const { createHealthController } = require('../controllers/health.controller');

/** Composition root: merakit repository -> service -> controller, lalu memetakan route. */
function buildRouter({ db, config }) {
  const catalog = createCatalogRepository(db);
  const assessmentRepo = createAssessmentRepository(db);

  const company = createCompanyController(createCompanyService(catalog));
  const insight = createInsightController(createInsightService(catalog));
  const offering = createOfferingController(createOfferingService(catalog));
  const ops = createOperationsController(createOperationsService(catalog));
  const industry = createIndustryController(createIndustryService(catalog));
  const assessment = createAssessmentController(createAssessmentService({ catalog, repo: assessmentRepo }));
  const health = createHealthController(db);

  const adminOnly = [requireApiKey(config)];
  const submitLimit = [rateLimit(config.rateLimit)];
  const r = new Router();

  r.get('/api', () => ({ message: 'Vyantric API', data: {
    name: 'Vyantric API', version: '1.0.0', docs: 'See README.md',
    endpoints: r.routes.filter((x) => x.path !== '/api').map((x) => `${x.method} ${x.path}`),
  } }));
  r.get('/api/health', health.health);

  r.get('/api/company', company.profile);
  r.get('/api/company/contact', company.contacts);
  r.get('/api/services', company.services);
  r.get('/api/services/:slug', company.service);

  r.get('/api/landscape', insight.narrative);
  r.get('/api/frameworks', insight.frameworks);
  r.get('/api/framework-mappings', insight.frameworkMappings);

  r.get('/api/packages', offering.packages);
  r.get('/api/packages/:slug', offering.package);
  r.get('/api/add-ons', offering.addOns);
  r.get('/api/commercial-terms', offering.commercialTerms);
  r.get('/api/sla', offering.sla);

  r.get('/api/security-cycle', ops.cycle);
  r.get('/api/incident-workflow', ops.incidentWorkflow);
  r.get('/api/onboarding', ops.onboarding);
  r.get('/api/deployment-models', ops.deploymentModels);
  r.get('/api/success-metrics', ops.metrics);
  r.get('/api/soc-comparison', ops.socComparison);
  r.get('/api/architecture', ops.architecture);
  r.get('/api/roadmap', ops.roadmap);

  r.get('/api/industries', industry.list);
  r.get('/api/industries/:slug', industry.show);
  r.get('/api/scenarios', industry.scenarios);

  r.get('/api/assessments/options', assessment.options);               // harus sebelum /:id
  r.post('/api/assessments', assessment.create, submitLimit);
  r.get('/api/assessments', assessment.list, adminOnly);
  r.get('/api/assessments/:id', assessment.show, adminOnly);

  return r;
}

module.exports = { buildRouter };
