'use strict';
const { transaction } = require('../config/database');
const company = require('./data/company');
const narrative = require('./data/narrative');
const offerings = require('./data/offerings');
const ops = require('./data/operations');

const toDb = (v) => {
  if (v === undefined || v === null) return null;
  if (typeof v === 'boolean') return v ? 1 : 0;
  if (typeof v === 'object') return JSON.stringify(v);
  return v;
};

/** Sisipkan baris; kolom diambil dari key objek. sort_order otomatis bila tabel memilikinya. */
function insertRows(db, table, rows, { autoSort = false } = {}) {
  const ids = [];
  rows.forEach((row, i) => {
    const data = autoSort && row.sort_order === undefined ? { ...row, sort_order: i + 1 } : row;
    const cols = Object.keys(data);
    const sql = `INSERT INTO ${table} (${cols.join(', ')}) VALUES (${cols.map(() => '?').join(', ')})`;
    ids.push(db.prepare(sql).run(...cols.map((c) => toDb(data[c]))).lastInsertRowid);
  });
  return ids;
}

// Urutan hapus: anak dulu, baru induk. Tabel `assessments` TIDAK pernah disentuh seeder.
const CATALOG_TABLES = [
  'package_features', 'packages', 'scenarios', 'industries', 'contacts', 'company_profile', 'pillars', 'services',
  'differentiators', 'insights', 'statistics', 'frameworks', 'framework_mappings', 'security_cycle_stages',
  'incident_workflow_steps', 'deliverables', 'deployment_models', 'add_ons', 'commercial_terms', 'sla_targets',
  'onboarding_phases', 'assessment_scope_steps', 'success_metrics', 'soc_comparisons', 'architecture_layers',
  'data_sources', 'roadmap_phases', 'site_notes',
];

function seed(db) {
  return transaction(db, () => {
    for (const t of CATALOG_TABLES) db.exec(`DELETE FROM ${t}`);

    insertRows(db, 'company_profile', [company.profile]);
    insertRows(db, 'contacts', company.contacts);
    insertRows(db, 'pillars', company.pillars, { autoSort: true });
    insertRows(db, 'services', company.services, { autoSort: true });
    insertRows(db, 'differentiators', company.differentiators, { autoSort: true });
    insertRows(db, 'industries', company.industries, { autoSort: true });
    insertRows(db, 'scenarios', company.scenarios, { autoSort: true });
    insertRows(db, 'soc_comparisons', company.socComparisons, { autoSort: true });

    insertRows(db, 'insights', narrative.insights, { autoSort: true });
    insertRows(db, 'statistics', narrative.statistics, { autoSort: true });
    insertRows(db, 'frameworks', narrative.frameworks, { autoSort: true });
    insertRows(db, 'framework_mappings', narrative.frameworkMappings, { autoSort: true });

    // Paket: induk lebih dulu (inherits_from FK), lalu fitur
    for (const { features, ...pkg } of offerings.packages) {
      insertRows(db, 'packages', [pkg], { autoSort: false });
      db.prepare('UPDATE packages SET sort_order = ? WHERE id = ?').run(pkg.id, pkg.id);
      insertRows(db, 'package_features', features.map((feature, i) => ({ package_id: pkg.id, feature, sort_order: i + 1 })));
    }
    insertRows(db, 'add_ons', offerings.addOns, { autoSort: true });
    insertRows(db, 'commercial_terms', offerings.commercialTerms, { autoSort: true });
    insertRows(db, 'sla_targets', offerings.slaTargets, { autoSort: true });

    insertRows(db, 'security_cycle_stages', ops.cycleStages);
    insertRows(db, 'incident_workflow_steps', ops.incidentWorkflow);
    insertRows(db, 'deliverables', ops.deliverables);
    insertRows(db, 'deployment_models', ops.deploymentModels, { autoSort: true });
    insertRows(db, 'onboarding_phases', ops.onboardingPhases);
    insertRows(db, 'assessment_scope_steps', ops.assessmentScopeSteps);
    insertRows(db, 'success_metrics', ops.successMetrics);
    insertRows(db, 'architecture_layers', ops.architectureLayers);
    insertRows(db, 'data_sources', ops.dataSources);
    insertRows(db, 'roadmap_phases', ops.roadmapPhases);
    insertRows(db, 'site_notes', Object.entries(ops.siteNotes).map(([note_key, body]) => ({ note_key, body })));

    return db.prepare('SELECT COUNT(*) AS n FROM packages').get().n;
  });
}

module.exports = { seed };

if (require.main === module) {
  const config = require('../config');
  const { openDatabase } = require('../config/database');
  const { migrate } = require('../db/migrate');
  const db = openDatabase(config.dbPath);
  migrate(db);
  seed(db);
  const counts = CATALOG_TABLES.map((t) => `${t}=${db.prepare(`SELECT COUNT(*) AS n FROM ${t}`).get().n}`);
  console.log('Seed complete.\n  ' + counts.join('\n  '));
  db.close();
}
