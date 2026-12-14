'use strict';
const { NotFound } = require('../core/errors');

function createOfferingService(repo) {
  /** Paket + fitur sendiri + fitur turunan (inheritance Essential -> Pro -> Sovereign). */
  function packages() {
    const list = repo.packages();
    const bySlug = new Map(list.map((p) => [p.slug, p]));
    const chain = (p) => (p.inherits_from ? [...chain(bySlug.get(p.inherits_from)), p] : [p]);
    return list.map((p) => {
      const { id, sort_order, features, endpoint_limit, log_source_limit, packet_capture_retention_days, limits_note, ...rest } = p;
      const lineage = chain(p);
      return {
        ...rest,
        includes_tier: p.inherits_from,
        limits: {
          endpoints: p.endpoint_limit,                       // null = no cap
          log_sources: p.log_source_limit,                   // null = per scope
          packet_capture_retention_days: p.packet_capture_retention_days, // null = per contract
          note: p.limits_note,
        },
        features,
        all_features: lineage.flatMap((x) => x.features),
        same_contractual_sla: true,
      };
    });
  }
  const group = (rows) => {
    const out = [];
    for (const r of rows) {
      let g = out.find((x) => x.service === r.service && x.measurement === r.measurement);
      if (!g) { g = { service: r.service, measurement: r.measurement, targets: {} }; out.push(g); }
      const t = { text: r.target_text, value: r.target_value, unit: r.unit };
      if (r.severity) g.targets[r.severity] = t; else g.targets.all = t;
    }
    return out;
  };

  return {
    packages,
    packageBySlug(slug) {
      const p = packages().find((x) => x.slug === slug);
      if (!p) throw new NotFound(`Package "${slug}" not found.`);
      return p;
    },
    packagesNote: () => repo.note('packages'),
    addOns: () => repo.addOns(),
    addOnsNote: () => repo.note('add_ons'),
    commercialTerms: () => ({
      included_in_tier_price: repo.commercialTerms('included'),
      billed_separately: repo.commercialTerms('billed_separately'),
      not_included: repo.commercialTerms('not_included'),
      site_definition: repo.commercialTerms('definition')[0] || null,
    }),
    sla: () => ({ applies_to_all_tiers: true, commitments: group(repo.slaTargets()), sla_credits: 'SLA credits apply when commitments are breached.' }),
    slaNote: () => repo.note('sla'),
  };
}
module.exports = { createOfferingService };
