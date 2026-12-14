'use strict';
// Sumber: deck hal. 10, 10A, 10B, 10C

const packages = [
  {
    id: 1, slug: 'essential', name: 'Vyantric SOC Essential',
    target_audience: 'Organizations with no internal security function.',
    inherits_from: null, endpoint_limit: 200, log_source_limit: 20, packet_capture_retention_days: 7, limits_note: null,
    features: [
      '24/7 SOC monitoring, triage and response',
      'Up to 200 endpoints · 20 log sources',
      'Traffic packet capture — 7-day retention',
      'Only analyst-verified incidents',
      'Board-ready monthly reporting',
      'One 10 Gbps sensor + 30 TB — included',
      'On-site DFIR, IR retainer, compliance support — included',
    ],
  },
  {
    id: 2, slug: 'pro', name: 'Vyantric MDR Pro',
    target_audience: 'Limited IT staff, no dedicated security team.',
    inherits_from: 'essential', endpoint_limit: 500, log_source_limit: 50, packet_capture_retention_days: 30, limits_note: null,
    features: [
      'Up to 500 endpoints and 50 log sources',
      'Traffic packet capture — 30-day retention',
      'Quarterly threat hunting + IOC analysis',
      'Platform access for your own analysts',
    ],
  },
  {
    id: 3, slug: 'sovereign', name: 'Vyantric Sovereign',
    target_audience: 'OJK-supervised entities, government agencies, SOEs, critical infrastructure.',
    inherits_from: 'pro', endpoint_limit: null, log_source_limit: null, packet_capture_retention_days: null,
    limits_note: '500+ endpoints (no cap); log sources and packet capture retention per scope/contract.',
    features: [
      'Dedicated platform instance — not shared',
      '500+ endpoints · log sources per scope',
      'Packet capture retention per contract',
    ],
  },
];

const addOns = [
  { slug: 'additional-site', name: 'Additional Site', billing_basis: '+22% of tier price, per site.', surcharge_percent: 22,
    applies_when: 'Every second location onward. Includes one 30 TB sensor — no separate lease charge.' },
  { slug: 'additional-endpoints', name: 'Additional Endpoints', billing_basis: 'Per endpoint per year.', surcharge_percent: null,
    applies_when: 'Above the tier limit — 200 for ESSENTIAL, 500 for PRO. SOVEREIGN has no cap.' },
  { slug: 'additional-log-sources', name: 'Additional Log Sources', billing_basis: 'Per source per year.', surcharge_percent: null,
    applies_when: 'Above the tier limit — 20 for ESSENTIAL, 50 for PRO. SOVEREIGN per scope.' },
  { slug: 'sfp-throughput-card', name: 'SFP Throughput Card', billing_basis: 'Per Gbps per year.', surcharge_percent: null,
    applies_when: 'Above the 10 Gbps already included on the bundled sensor.' },
  { slug: 'additional-storage', name: 'Additional Storage', billing_basis: 'Per TB per year.', surcharge_percent: null,
    applies_when: 'Above 30 TB per sensor. Zero where you supply your own compatible NAS.' },
  { slug: 'additional-sensor', name: 'Additional Sensor', billing_basis: 'Per unit per year.', surcharge_percent: null,
    applies_when: 'One sensor per site is included. Only units beyond that are billed.' },
];

const commercialTerms = [
  { category: 'included', description: '24/7 monitoring, triage and response by Vyantric analysts' },
  { category: 'included', description: "Traffic packet capture at your tier's retention depth, with 30 TB of storage per sensor by default" },
  { category: 'included', description: 'Every detection and threat intelligence licence we use' },
  { category: 'included', description: 'Onboarding, log source integration and detection tuning within the tier limit' },
  { category: 'included', description: 'One sensor at 10 Gbps + 30 TB storage per site — installation, faulty-unit replacement, refresh' },
  { category: 'included', description: 'Board-ready monthly reporting and a quarterly review with your lead analyst' },
  { category: 'included', description: 'Service credits when an SLA commitment is breached' },
  { category: 'billed_separately', description: 'Travel and accommodation outside Jabodetabek' },
  { category: 'billed_separately', description: 'Specialist forensic hardware and third-party services' },
  { category: 'billed_separately', description: 'Endpoints and log sources above the tier limit — unit rates, locked in the contract' },
  { category: 'billed_separately', description: 'Sensors beyond one per site · throughput cards above 10 Gbps · storage above 30 TB' },
  { category: 'billed_separately', description: 'Additional sites — +22% of the tier price, per site' },
  { category: 'billed_separately', description: 'PPN and PPh 23' },
  { category: 'not_included', description: 'Ransomware negotiation' },
  { category: 'not_included', description: 'Legal counsel' },
  { category: 'not_included', description: 'Bulk notification mailing' },
  { category: 'not_included', description: 'Recovery engineering' },
  { category: 'definition', description: 'What counts as one site: one network location where we collect telemetry — one collection point, one sensor or one tap you provide. A head office is one site; a data centre is one site; a plant with a separate OT network is one site. Branches whose traffic backhauls to a monitored site are not counted separately — we bill the collection point, not the number of offices.' },
];

const SM = 'Security monitoring & analysis';
const slaTargets = [
  { service: SM, measurement: 'First response', severity: 'low', target_text: '12 hours', target_value: 12, unit: 'hours' },
  { service: SM, measurement: 'First response', severity: 'medium', target_text: '2 hours', target_value: 2, unit: 'hours' },
  { service: SM, measurement: 'First response', severity: 'high', target_text: '1 hour', target_value: 1, unit: 'hours' },
  { service: SM, measurement: 'Updated analysis delivered', severity: 'low', target_text: '72 hours', target_value: 72, unit: 'hours' },
  { service: SM, measurement: 'Updated analysis delivered', severity: 'medium', target_text: '48 hours', target_value: 48, unit: 'hours' },
  { service: SM, measurement: 'Updated analysis delivered', severity: 'high', target_text: '12 hours', target_value: 12, unit: 'hours' },
  { service: SM, measurement: 'Solution time', severity: 'low', target_text: 'Monthly report', target_value: null, unit: null },
  { service: SM, measurement: 'Solution time', severity: 'medium', target_text: '72 hours', target_value: 72, unit: 'hours' },
  { service: SM, measurement: 'Solution time', severity: 'high', target_text: '24 hours', target_value: 24, unit: 'hours' },
  { service: SM, measurement: 'False positives per month', severity: null, target_text: 'maximum 10', target_value: 10, unit: 'per month (max)' },
  { service: 'Service availability', measurement: 'SOC operation', severity: null, target_text: '99.90%', target_value: 99.9, unit: 'percent' },
  { service: 'Service availability', measurement: 'System / appliance', severity: null, target_text: '99%', target_value: 99, unit: 'percent' },
  { service: 'Helpdesk', measurement: 'First response', severity: null, target_text: '5 minutes', target_value: 5, unit: 'minutes' },
  { service: 'Incident response', measurement: 'On-site arrival', severity: null, target_text: '2 hours (Jabodetabek)', target_value: 2, unit: 'hours' },
];

module.exports = { packages, addOns, commercialTerms, slaTargets };
