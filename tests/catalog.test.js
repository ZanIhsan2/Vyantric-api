'use strict';
const { test, before, after, describe } = require('node:test');
const assert = require('node:assert/strict');
const { startTestServer } = require('./helpers');

let t;
before(async () => { t = await startTestServer(); });
after(() => t.close());

describe('Catalog endpoints (data resmi dari deck)', () => {
  test('GET /api/health -> 200 envelope', async () => {
    const r = await t.call('GET', '/api/health');
    assert.equal(r.status, 200);
    assert.equal(r.json.success, true);
    assert.equal(r.json.data.status, 'up');
  });

  test('GET /api/company -> tagline, badges, pillars, contact', async () => {
    const { json } = await t.call('GET', '/api/company');
    assert.equal(json.data.tagline, 'Continuous Cybersecurity Operations, Run for You.');
    assert.equal(json.data.badges.length, 4);
    assert.equal(json.data.pillars.length, 4);
    assert.ok(json.data.contacts.some((c) => c.email === 'alex@vyantric.com' && c.phone === '+62 812 9655 6868'));
    assert.ok(json.data.contacts.some((c) => /SCBD/.test(c.address || '')));
  });

  test('GET /api/packages -> 3 tier dengan limit yang benar', async () => {
    const { json } = await t.call('GET', '/api/packages');
    const [e, p, s] = json.data;
    assert.deepEqual(json.data.map((x) => x.slug), ['essential', 'pro', 'sovereign']);
    assert.deepEqual([e.limits.endpoints, e.limits.log_sources, e.limits.packet_capture_retention_days], [200, 20, 7]);
    assert.deepEqual([p.limits.endpoints, p.limits.log_sources, p.limits.packet_capture_retention_days], [500, 50, 30]);
    assert.equal(s.limits.endpoints, null);
    assert.equal(s.includes_tier, 'pro');
    assert.ok(s.all_features.length > s.features.length, 'Sovereign mewarisi fitur tier di bawahnya');
    assert.ok(json.data.every((x) => x.same_contractual_sla === true));
  });

  test('GET /api/packages/:slug 200 dan 404', async () => {
    assert.equal((await t.call('GET', '/api/packages/pro')).json.data.name, 'Vyantric MDR Pro');
    const nf = await t.call('GET', '/api/packages/platinum');
    assert.equal(nf.status, 404);
    assert.equal(nf.json.success, false);
  });

  test('GET /api/add-ons -> 6 add-on, Additional Site = +22%', async () => {
    const { json } = await t.call('GET', '/api/add-ons');
    assert.equal(json.data.length, 6);
    assert.equal(json.data.find((a) => a.slug === 'additional-site').surcharge_percent, 22);
  });

  test('GET /api/commercial-terms -> included, billed separately, not included, definisi site', async () => {
    const { json } = await t.call('GET', '/api/commercial-terms');
    assert.equal(json.data.not_included.length, 4);
    assert.ok(json.data.billed_separately.some((x) => /PPN and PPh 23/.test(x)));
    assert.ok(json.data.billed_separately.some((x) => /outside Jabodetabek/.test(x)));
    assert.match(json.data.site_definition, /one site/i);
  });

  test('GET /api/sla -> nilai SLA kontraktual', async () => {
    const { json } = await t.call('GET', '/api/sla');
    const find = (m, s) => json.data.commitments.find((c) => c.measurement === m && (!s || c.service === s));
    assert.equal(json.data.applies_to_all_tiers, true);
    assert.deepEqual(
      ['high', 'medium', 'low'].map((k) => find('First response', 'Security monitoring & analysis').targets[k].value), [1, 2, 12]);
    assert.deepEqual(['high', 'medium', 'low'].map((k) => find('Updated analysis delivered').targets[k].value), [12, 48, 72]);
    assert.equal(find('Solution time').targets.high.value, 24);
    assert.equal(find('Solution time').targets.medium.value, 72);
    assert.equal(find('False positives per month').targets.all.value, 10);
    assert.equal(find('SOC operation').targets.all.value, 99.9);
    assert.equal(find('System / appliance').targets.all.value, 99);
    assert.equal(find('First response', 'Helpdesk').targets.all.value, 5);
    assert.equal(find('On-site arrival').targets.all.text, '2 hours (Jabodetabek)');
  });

  test('GET /api/security-cycle -> 6 tahap + deliverables; /incident-workflow -> 10 langkah', async () => {
    const c = (await t.call('GET', '/api/security-cycle')).json.data;
    assert.deepEqual(c.stages.map((s) => s.name), ['Detect', 'Triage', 'Investigate', 'Respond', 'Report', 'Improve']);
    assert.equal(c.deliverables.per_case.length, 7);
    assert.equal(c.deliverables.per_period.length, 6);
    assert.equal((await t.call('GET', '/api/incident-workflow')).json.data.steps.length, 10);
  });

  test('GET /api/onboarding -> 4 fase 90 hari + assessment 2 minggu', async () => {
    const { data } = (await t.call('GET', '/api/onboarding')).json;
    assert.deepEqual(data.phases.map((p) => [p.day_start, p.day_end]), [[0, 15], [16, 30], [31, 60], [61, 90]]);
    assert.equal(data.optional_pre_step.scope.length, 4);
  });

  test('GET /api/industries & /api/scenarios -> problem/solution/result', async () => {
    const { json } = await t.call('GET', '/api/scenarios');
    const slugs = json.data.map((s) => s.slug);
    for (const s of ['financial-institution', 'manufacturing', 'enterprise-group']) assert.ok(slugs.includes(s));
    assert.ok(json.data.every((s) => s.problem && s.solution && s.result));
    const ind = (await t.call('GET', '/api/industries/financial-services')).json.data;
    assert.equal(ind.scenarios[0].slug, 'financial-institution');
    assert.equal((await t.call('GET', '/api/industries')).json.data.industries.length, 5);
    assert.equal((await t.call('GET', '/api/industries/unknown')).status, 404);
  });

  test('Endpoint referensi lain mengembalikan data', async () => {
    for (const p of ['/api/landscape', '/api/frameworks', '/api/framework-mappings', '/api/deployment-models', '/api/success-metrics',
      '/api/soc-comparison', '/api/architecture', '/api/roadmap', '/api/services', '/api/company/contact', '/api']) {
      const r = await t.call('GET', p);
      assert.equal(r.status, 200, p);
      assert.equal(r.json.success, true, p);
    }
    const lm = (await t.call('GET', '/api/landscape')).json.data;
    assert.equal(lm.the_stakes.statistics.length, 4);
    assert.equal(lm.the_cost.length, 8);
  });
});

describe('Error handling & envelope', () => {
  test('404 route tidak dikenal -> envelope error', async () => {
    const r = await t.call('GET', '/api/nope');
    assert.equal(r.status, 404);
    assert.deepEqual(Object.keys(r.json).sort(), ['errors', 'message', 'success']);
  });
  test('405 method salah -> Allow header', async () => {
    const r = await t.call('POST', '/api/packages', { body: {} });
    assert.equal(r.status, 405);
    assert.match(r.headers.get('allow'), /GET/);
  });
  test('trailing slash dinormalisasi & CORS header ada', async () => {
    const r = await t.call('GET', '/api/packages/');
    assert.equal(r.status, 200);
    assert.equal(r.headers.get('access-control-allow-origin'), '*');
  });
});
