'use strict';
// Sumber: VYANTRIC - General Deck (hal. 1, 17, 18, 20-23, 26)

const profile = {
  id: 1,
  name: 'Vyantric',
  tagline: 'Continuous Cybersecurity Operations, Run for You.',
  category: 'Managed Security Services',
  services_summary: '24/7 SOC · MDR · Threat Intelligence · Incident Response · Compliance Reporting',
  badges: ['24/7 SOC & MDR', 'Vendor-Agnostic', 'Evidence-Ready', 'ASEAN-Based Operations'],
  positioning: 'Security is no longer a perimeter. It is continuous trust.',
  about: 'Vyantric is a cybersecurity operations company. We own the client relationship, the SLA, the SOC operation, and the service outcome — end to end.',
  mission: 'Vyantric converts telemetry into evidence-grade cases, response actions, and board-ready reporting.',
  ownership_statement: 'Vyantric owns the commercial contract, SLA, service delivery, reporting, and client escalation process.',
  technology_statement: "Vyantric's internal technology stack, including the Neurogs security operations suite and NOGTUS evidence layer where deployed, supports detection, correlation, investigation, and reporting. Vyantric owns the service outcome.",
  ideal_client: 'Organizations with 50–5,000+ endpoints, compliance obligations, sensitive data, or critical infrastructure — seeking continuous security operations without building an internal SOC.',
};

const contacts = [
  { id: 1, type: 'person', name: 'Alexander Sie To', organization: 'Vyantric', email: 'alex@vyantric.com', phone: '+62 812 9655 6868', address: null, sort_order: 1 },
  { id: 2, type: 'office', name: 'Jakarta Office', organization: 'Vyantric', email: null, phone: null,
    address: 'Indonesia Stock Exchange Building, Tower 1 Level 3 Suite 304, SCBD, Jl. Jend. Sudirman Kav. 52-53, Jakarta Selatan 12190', sort_order: 2 },
];

const pillars = [
  { slug: 'security-operations', name: 'Security Operations', description: 'SOC as a Service, MDR, Threat Hunting, Incident Response & Digital Forensics' },
  { slug: 'intelligence-operations', name: 'Intelligence Operations', description: 'Threat Intelligence, Dark Web Monitoring, Brand & Attack Surface Monitoring' },
  { slug: 'infrastructure-protection', name: 'Infrastructure Protection', description: 'Network, Cloud, Identity & Endpoint Security with Zero Trust Architecture' },
  { slug: 'industrial-smart-ops', name: 'Industrial & Smart Ops', description: 'OT/IoT Security, Smart City Security, Command Center Integration' },
];

const services = [
  { slug: '24-7-soc', name: '24/7 SOC', summary: 'Continuous monitoring and alert triage across all environments.' },
  { slug: 'mdr', name: 'MDR', summary: 'Managed detection, investigation, and response support.' },
  { slug: 'threat-intelligence', name: 'Threat Intelligence', summary: 'Threat context, indicators, actor tracking, dark web and attack surface monitoring.' },
  { slug: 'incident-response', name: 'Incident Response', summary: 'Containment coordination, evidence collection, timeline, and post-incident report.' },
  { slug: 'compliance-evidence', name: 'Compliance Evidence', summary: 'Monthly reports, incident register, SLA metrics, and audit-support evidence.' },
  { slug: 'continuous-improvement', name: 'Continuous Improvement', summary: 'Detection tuning, playbook refinement, threat hunting, and maturity roadmap.' },
];

const differentiators = [
  { slug: 'owns-the-outcome', title: 'Vyantric Owns the Outcome', description: 'One accountable partner for monitoring, triage, response coordination, reporting, and governance. Not a tool. Not a reseller.' },
  { slug: 'vendor-agnostic', title: 'Vendor-Agnostic', description: "Works with the client's existing security stack. No forced tool replacement. Built around your environment, not ours." },
  { slug: 'evidence-first', title: 'Evidence-First', description: 'Every validated case is built for investigation, audit, and management reporting.' },
  { slug: 'flexible-deployment', title: 'Flexible Deployment', description: 'Managed, hybrid, private, co-managed, or multi-site — to match your risk profile and data-residency requirements.' },
  { slug: 'asean-based-enterprise-ready', title: 'ASEAN-Based, Enterprise-Ready', description: "Local operating context with global cybersecurity standards. Supported by Vyantric's internal security operations technology stack." },
  { slug: 'intelligence-driven', title: 'Intelligence-Driven', description: 'Threat intelligence, dark web monitoring, and attack surface visibility to anticipate threats before they become incidents.' },
];

const industries = [
  { id: 1, slug: 'manufacturing-industrial', name: 'Manufacturing & Industrial', description: 'Securing OT networks, production systems, and connected infrastructure.' },
  { id: 2, slug: 'logistics-supply-chain', name: 'Logistics & Supply Chain', description: 'Protecting fleets, warehouses, platforms, and third-party integrations.' },
  { id: 3, slug: 'financial-services', name: 'Financial Services', description: 'Reducing fraud, phishing, credential theft, and compliance risk.' },
  { id: 4, slug: 'healthcare', name: 'Healthcare', description: 'Protecting patient data, medical systems, and operational continuity.' },
  { id: 5, slug: 'smart-cities-public-sector', name: 'Smart Cities & Public Sector', description: 'Cyber intelligence, AI-assisted monitoring, and command center integration.' },
];

// Hanya 3 skenario yang tercantum di deck hal. 25. Hasil bersifat kualitatif - tidak ada angka karangan.
const scenarios = [
  { slug: 'financial-institution', title: 'Financial Institution', industry_id: 3,
    problem: 'Phishing attacks, credential theft, unauthorized access & regulatory compliance pressure',
    solution: 'UEBA deployment, IAM anomaly monitoring, real-time containment & compliance reporting',
    result: 'Significant reduction in response time. Audit-ready evidence delivered monthly.' },
  { slug: 'manufacturing', title: 'Manufacturing', industry_id: 1,
    problem: 'Unmonitored OT/IT environment at risk of ransomware and operational disruption',
    solution: 'NDR deployment, anomaly detection & early ransomware detection across OT and IT layers',
    result: 'Potential downtime risk reduced. Operational continuity maintained.' },
  { slug: 'enterprise-group', title: 'Enterprise Group', industry_id: null,
    problem: 'Multiple subsidiaries with no centralized security visibility or governance',
    solution: 'Multi-tenant SOC & cross-entity threat correlation with unified reporting',
    result: 'Centralized governance, reduced security cost, and board-ready reporting across entities.' },
];

const socComparisons = [
  { aspect: 'Setup Cost', internal_soc: 'USD 1M–5M+ upfront', vyantric: 'Minimal upfront, opex model' },
  { aspect: 'Time to Deploy', internal_soc: '12–24 months to maturity', vyantric: '90-day onboarding' },
  { aspect: 'Talent', internal_soc: 'Difficult to hire, high attrition', vyantric: 'Analysts and process included' },
  { aspect: 'Scalability', internal_soc: 'Complex and costly', vyantric: 'Flexible package model' },
  { aspect: 'Reporting', internal_soc: 'Manual, inconsistent', vyantric: 'Evidence-ready, board-ready' },
];

module.exports = { profile, contacts, pillars, services, differentiators, industries, scenarios, socComparisons };
