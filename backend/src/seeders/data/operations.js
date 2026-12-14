'use strict';
// Sumber: deck hal. 8, 9, 10, 11, 12, 26, 28, 29, 32, 33

const cycleStages = [
  { step: 1, name: 'Detect', description: 'Across network, endpoint, cloud, identity, OT/IoT' },
  { step: 2, name: 'Triage', description: 'Analyst-validated, prioritized by severity' },
  { step: 3, name: 'Investigate', description: 'Root cause, affected assets, full evidence trail' },
  { step: 4, name: 'Respond', description: 'Containment coordination and response actions' },
  { step: 5, name: 'Report', description: 'Technical, executive, and compliance-ready outputs' },
  { step: 6, name: 'Improve', description: 'Detection tuning, playbook refinement, maturity roadmap' },
];

const deliverables = [
  ...['Confirmed incident, not raw alert', 'Investigation timeline', 'Affected assets and scope', 'Severity and business impact assessment',
    'Response actions taken', 'Root cause where available', 'Recommended remediation'].map((name, i) => ({ scope: 'per_case', name, sort_order: i + 1 })),
  ...['SLA performance metrics', 'Monthly executive cyber posture report', 'Incident register and trend analysis',
    'Compliance evidence pack', 'Vulnerability and exposure trends', 'Continuous improvement roadmap'].map((name, i) => ({ scope: 'per_period', name, sort_order: i + 1 })),
];

const incidentWorkflow = [
  [ 'Detection', 'Alert triggered by SIEM, EDR, NDR, or threat intelligence feed.' ],
  [ 'Triage', 'Vyantric analyst reviews and prioritizes the alert.' ],
  [ 'Validation', 'Analyst confirms whether the alert is a true positive.' ],
  [ 'Severity Assignment', 'Incident classified by severity (P1–P4) and business impact.' ],
  [ 'Escalation', 'Client notified per agreed escalation matrix.' ],
  [ 'Containment Recommendation', 'Vyantric recommends containment actions.' ],
  [ 'Evidence Collection', 'Full evidence trail preserved for investigation and audit.' ],
  [ 'Incident Report', 'Detailed incident report delivered to client.' ],
  [ 'Lessons Learned', 'Root cause and contributing factors documented.' ],
  [ 'Detection Improvement', 'Detection rules and playbooks updated based on findings.' ],
].map(([name, description], i) => ({ step: i + 1, name, description }));

const deploymentModels = [
  { slug: 'managed-soc', name: 'Managed SOC', operated_by: 'Vyantric Security Operations Team', description: 'Centralized monitoring and triage. Fastest deployment, lowest overhead.' },
  { slug: 'hybrid-soc', name: 'Hybrid SOC', operated_by: 'Vyantric Security Operations Team', description: 'Client-side collectors on-site with Vyantric monitoring, triage & escalation.' },
  { slug: 'private-dedicated', name: 'Private / Dedicated', operated_by: 'Vyantric Security Operations Team', description: 'Dedicated SIEM/SOAR instance for strict data-segregation or regulated clients.' },
  { slug: 'co-managed-soc', name: 'Co-Managed SOC', operated_by: 'Your team + Vyantric Security Operations Team', description: 'Vyantric augments your internal team with monitoring, triage & response support.' },
  { slug: 'multi-site-command', name: 'Multi-Site Command', operated_by: 'Vyantric Security Operations Team', description: 'Unified security operations across branches, subsidiaries, facilities, or regions.' },
];

const onboardingPhases = [
  { step: 1, name: 'Discovery', day_start: 0, day_end: 15, activities: ['Critical asset mapping', 'Risk baseline', 'Existing tool review', 'Log source prioritization'] },
  { step: 2, name: 'Integration', day_start: 16, day_end: 30, activities: ['Collector and integration setup', 'Escalation matrix defined', 'Initial detection rules activated', 'Reporting format aligned'] },
  { step: 3, name: 'Pilot Operations', day_start: 31, day_end: 60, activities: ['Pilot monitoring begins', 'Alert tuning and false-positive reduction', 'Threat intelligence enrichment', 'Incident workflow validation'] },
  { step: 4, name: 'Operational Handover', day_start: 61, day_end: 90, activities: ['Full operational coverage', 'First executive report delivered', 'SLA tracking begins', 'Maturity roadmap presented', 'Continuous improvement cycle starts'] },
];

const assessmentScopeSteps = [
  'Discovery & Critical Asset Review',
  'Existing Tool & Log Source Mapping',
  'Attack Surface & Identity Exposure Review',
  'Incident Response & Compliance Evidence Gap Review',
].map((name, i) => ({ step: i + 1, name }));

const metricGroups = {
  Coverage: ['Critical asset visibility', 'Log source coverage', 'Endpoint / identity / network coverage'],
  'Detection & Response': ['Mean Time to Detect (MTTD)', 'Mean Time to Triage (MTTriage)', 'Mean Time to Respond (MTTR)', 'Validated incidents vs. false positives'],
  'Risk Reduction': ['Critical vulnerability remediation trend', 'Attack surface reduction', 'Incident playbook readiness'],
  Governance: ['SLA compliance', 'Executive report delivery', 'Compliance evidence readiness', 'Quarterly maturity improvement'],
};
const successMetrics = Object.entries(metricGroups).flatMap(([category, names]) => names.map((name, i) => ({ category, name, sort_order: i + 1 })));

const architectureLayers = [
  [ 'Client Environment', 'Endpoint, firewall, network, cloud, identity, email, VPN, servers, applications, OT/IoT where relevant, third-party tools.' ],
  [ 'Telemetry & Collection Layer', 'Log collection, API ingestion, network sensors, EDR agents, OT-safe passive taps.' ],
  [ 'Correlation & Detection Layer', "Cross-source SIEM correlation, behavioral detection, signature-based and anomaly detection. Supported by Vyantric's internal technology stack including NOGTUS evidence layer where deployed." ],
  [ 'Threat Intelligence Enrichment', 'Indicator matching, actor context, dark web signals, attack surface data.' ],
  [ 'Analyst Investigation', 'Vyantric Security Operations Team validates, investigates, and root-causes each case. Case management and response workflow.' ],
  [ 'Response Coordination', 'Containment recommendations, escalation to client, response actions, evidence preservation.' ],
  [ 'Reporting & Governance', 'Executive cyber posture report, technical incident report, compliance evidence pack, SLA metrics, maturity roadmap.' ],
].map(([name, description], i) => ({ step: i + 1, name, description }));

const dataSources = [
  ...['Endpoints & servers (EDR)', 'Network, firewall & NDR', 'Cloud console & API logs', 'Identity: IAM / PAM / VPN', 'Email & web gateways',
    'Application logs', 'OT / IoT where present', 'Backup monitoring where relevant'].map((name, i) => ({ kind: 'telemetry', name, description: null, sort_order: i + 1 })),
  ...[['SIEM / SOAR', 'Ingest & orchestrate'], ['EDR / XDR', 'Endpoint & network'], ['NDR', 'Network detection'], ['Firewall / VPN / WAF', 'Perimeter & web'],
    ['IAM / PAM', 'Identity & privileged access'], ['Cloud / API', 'Posture & logs'], ['OT / DCIM / BMS', 'Facility & control'], ['Ticketing', 'Case handoff'],
    ['Threat intelligence', 'Enrichment'], ['Vulnerability scanner', 'Risk visibility']].map(([name, description], i) => ({ kind: 'integration', name, description, sort_order: i + 1 })),
];

const roadmapPhases = [
  { name: 'Foundation', month_start: 1, month_end: 3, items: ['SOC onboarding and log-source integration', 'Critical asset visibility established', 'Escalation matrix and playbooks activated', 'First executive report delivered'] },
  { name: 'Strengthen', month_start: 4, month_end: 6, items: ['Detection tuning and false-positive reduction', 'Threat intelligence enrichment integrated', 'Vulnerability management integration', 'First tabletop exercise conducted'] },
  { name: 'Deepen', month_start: 7, month_end: 9, items: ['Threat hunting program initiated', 'Attack surface monitoring active', 'Dark web monitoring active', 'Advanced reporting and trend analysis'] },
  { name: 'Govern', month_start: 10, month_end: 12, items: ['Board-level resilience report delivered', 'Compliance evidence pack compiled', '12-month maturity review completed', 'Year-2 roadmap presented'] },
];

const siteNotes = {
  benchmarks: 'Reference benchmarks — verify against published reports before each client presentation. IBM figures are 2026; Verizon DBIR figures are 2025.',
  compliance: 'Vyantric supports clients in operating, evidencing, and continuously improving the controls expected by these frameworks. Vyantric does not replace certification bodies or regulators.',
  packages: 'All tiers include the same contractual SLA. Final scope agreed per engagement.',
  add_ons: 'Every add-on is billed at a unit rate stated upfront — nothing appears later. Not included at all: ransomware negotiation, legal counsel, bulk notification mailing, and recovery engineering.',
  sla: 'Service levels are contractual and measured per engagement. SLA credits apply when commitments are breached. The same SLA applies on ESSENTIAL, PRO, and SOVEREIGN.',
  onboarding: 'Timeline is indicative. Final onboarding plan is agreed per engagement scope and environment complexity.',
  metrics: 'Final service levels are agreed per engagement. Sample targets are provided during the proposal stage.',
  deployment: 'Deployment model and data-residency options are agreed per engagement. Sovereign-ready, evidence-first operations across all models.',
  soc_comparison: 'Cost comparisons are indicative. Final commercial terms are agreed per engagement scope.',
  roadmap: 'Roadmap is indicative. Actual milestones are agreed per engagement based on environment complexity, risk profile, and client priorities.',
  framework_mapping: 'This mapping is indicative. Vyantric supports compliance alignment — not certification. Specific control mapping should be validated with a qualified compliance advisor.',
  integrations: 'Integration scope is agreed per engagement based on environment, data sources, and deployment model.',
  workflow: 'Escalation timelines and response procedures are agreed per engagement SLA.',
  architecture: 'NOGTUS and related Neurogs components may support selected evidence, detection, correlation, and investigation capabilities depending on deployment scope. Vyantric owns the service outcome.',
  assessment: 'Understand your exposure first — then deploy to your risk profile. Vyantric proposes a structured 2-week discovery before any SOC/MDR deployment.',
};

module.exports = {
  cycleStages, deliverables, incidentWorkflow, deploymentModels, onboardingPhases, assessmentScopeSteps,
  successMetrics, architectureLayers, dataSources, roadmapPhases, siteNotes,
};
