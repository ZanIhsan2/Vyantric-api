'use strict';
const { all, one, parseJson } = require('./base');

/** Akses baca (read-only) untuk seluruh tabel katalog. */
function createCatalogRepository(db) {
  return {
    note: (key) => (one(db, 'SELECT body FROM site_notes WHERE note_key = ?', key) || {}).body || null,

    companyProfile() {
      const r = one(db, 'SELECT * FROM company_profile WHERE id = 1');
      return r && { ...r, badges: parseJson(r.badges) };
    },
    contacts: () => all(db, 'SELECT type, name, organization, email, phone, address FROM contacts ORDER BY sort_order'),
    pillars: () => all(db, 'SELECT slug, name, description FROM pillars ORDER BY sort_order'),
    services: () => all(db, 'SELECT slug, name, summary FROM services ORDER BY sort_order'),
    serviceBySlug: (slug) => one(db, 'SELECT slug, name, summary FROM services WHERE slug = ?', slug),
    differentiators: () => all(db, 'SELECT slug, title, description FROM differentiators ORDER BY sort_order'),

    insights: (section) => all(db, 'SELECT title, description, highlight FROM insights WHERE section = ? ORDER BY sort_order', section),
    statistics: () => all(db, 'SELECT stat_value AS value, label, source, source_year FROM statistics ORDER BY sort_order'),
    frameworks: () => all(db, 'SELECT slug, name, description, framework_group AS "group" FROM frameworks ORDER BY sort_order'),
    frameworkMappings: () => all(db, 'SELECT deliverable, iso_nist_evidence, other_framework_evidence FROM framework_mappings ORDER BY sort_order'),

    cycleStages: () => all(db, 'SELECT step, name, description FROM security_cycle_stages ORDER BY step'),
    incidentWorkflow: () => all(db, 'SELECT step, name, description FROM incident_workflow_steps ORDER BY step'),
    deliverables: (scope) => all(db, 'SELECT name FROM deliverables WHERE scope = ? ORDER BY sort_order', scope).map((r) => r.name),
    deploymentModels: () => all(db, 'SELECT slug, name, operated_by, description FROM deployment_models ORDER BY sort_order'),

    packages() {
      const pkgs = all(db, 'SELECT * FROM packages ORDER BY sort_order');
      const feats = all(db, 'SELECT package_id, feature FROM package_features ORDER BY package_id, sort_order');
      return pkgs.map((p) => ({ ...p, features: feats.filter((f) => f.package_id === p.id).map((f) => f.feature) }));
    },
    addOns: () => all(db, 'SELECT slug, name, billing_basis, applies_when, surcharge_percent FROM add_ons ORDER BY sort_order'),
    commercialTerms: (category) => all(db, 'SELECT description FROM commercial_terms WHERE category = ? ORDER BY sort_order', category).map((r) => r.description),
    slaTargets: () => all(db, 'SELECT service, measurement, severity, target_text, target_value, unit FROM sla_targets ORDER BY sort_order'),

    onboardingPhases: () => all(db, 'SELECT step, name, day_start, day_end, activities FROM onboarding_phases ORDER BY step')
      .map((p) => ({ ...p, activities: parseJson(p.activities) })),
    assessmentScopeSteps: () => all(db, 'SELECT step, name FROM assessment_scope_steps ORDER BY step'),
    successMetrics: () => all(db, 'SELECT category, name FROM success_metrics ORDER BY id'),

    industries: () => all(db, 'SELECT slug, name, description FROM industries ORDER BY sort_order'),
    industryBySlug: (slug) => one(db, 'SELECT slug, name, description FROM industries WHERE slug = ?', slug),
    scenarios: () => all(db, `SELECT s.slug, s.title, i.slug AS industry, s.problem, s.solution, s.result
                              FROM scenarios s LEFT JOIN industries i ON i.id = s.industry_id ORDER BY s.sort_order`),
    socComparisons: () => all(db, 'SELECT aspect, internal_soc, vyantric FROM soc_comparisons ORDER BY sort_order'),

    architectureLayers: () => all(db, 'SELECT step, name, description FROM architecture_layers ORDER BY step'),
    dataSources: (kind) => all(db, 'SELECT name, description FROM data_sources WHERE kind = ? ORDER BY sort_order', kind),
    roadmapPhases: () => all(db, 'SELECT name, month_start, month_end, items FROM roadmap_phases ORDER BY month_start')
      .map((p) => ({ ...p, items: parseJson(p.items) })),
  };
}

module.exports = { createCatalogRepository };
