'use strict';
// Sumber: deck hal. 2-7, 21-22, 30

const insights = [
  // 01 · The Shift
  { section: 'shift', highlight: '24/7', title: 'Attackers operate continuously', description: 'Detection must too. There is no off-hours for threat actors.' },
  { section: 'shift', highlight: 'Minutes', title: 'Business impact begins quickly', description: 'Once access becomes action, dwell time is the enemy.' },
  { section: 'shift', highlight: '1 Gap', title: 'One team cannot watch everything', description: 'Internal IT and security teams are overloaded. The operations gap is real.' },
  // 02 · The Attack Surface
  { section: 'attack_surface', title: 'Cloud & SaaS', description: 'Workloads and data moved outside the traditional perimeter. Visibility gaps follow.' },
  { section: 'attack_surface', title: 'APIs', description: 'Machine-to-machine integrations are business-critical and often under-monitored.' },
  { section: 'attack_surface', title: 'Mobile & Remote Access', description: 'Users, devices, and applications operate everywhere.' },
  { section: 'attack_surface', title: 'Identity', description: 'Credentials, privileged accounts, and access tokens are now prime targets.' },
  { section: 'attack_surface', title: 'OT / IoT / Third Parties', description: 'Operational systems, devices, and vendors are now connected to business networks.' },
  // 04 · The Cost
  { section: 'cost', title: 'Operational Downtime', description: 'Service disruption and transaction delays cause direct revenue loss.' },
  { section: 'cost', title: 'Fraud & Account Takeover', description: 'Credential theft enables account takeover and fraud across systems.' },
  { section: 'cost', title: 'Data Exposure & Notification', description: 'Records exposed trigger mandatory breach notification obligations.' },
  { section: 'cost', title: 'Forensics & Legal Cost', description: 'Unbudgeted investigation, legal, and recovery expenses.' },
  { section: 'cost', title: 'Regulatory Inquiry', description: 'Audit findings, sanctions, and regulatory scrutiny.' },
  { section: 'cost', title: 'Reputation & Trust Erosion', description: 'Public coverage and long-tail erosion of customer and partner confidence.' },
  { section: 'cost', title: 'Executive Crisis Management', description: 'Leadership time diverted to incident response and communications.' },
  { section: 'cost', title: 'Customer & Partner Confidence Loss', description: 'Business relationships and pipeline affected.' },
  // 05 · The Gap
  { section: 'gap', title: 'Alerts, not incidents', description: 'Real threats are buried in noise without skilled triage.' },
  { section: 'gap', title: 'Tools in silos', description: 'Separate logs, separate dashboards, no unified correlation layer.' },
  { section: 'gap', title: 'Team overloaded', description: 'Competing priorities leave no capacity to investigate everything.' },
  { section: 'gap', title: 'Not 24/7', description: 'Off-hours increase attacker dwell time.' },
  { section: 'gap', title: 'Not board-ready', description: 'Raw dashboards are not governance-grade evidence.' },
];

const statistics = [
  { stat_value: 'USD 4.99M', label: 'Global average cost of a data breach.', source: 'IBM Cost of a Data Breach Report', source_year: 2026 },
  { stat_value: 'USD 6M', label: 'Average cost of AI-enabled malicious breaches.', source: 'IBM Cost of a Data Breach Report', source_year: 2026 },
  { stat_value: '80%', label: 'APAC breaches involving system intrusion.', source: 'Verizon DBIR APAC', source_year: 2025 },
  { stat_value: '83%', label: 'APAC breaches involving malware.', source: 'Verizon DBIR APAC', source_year: 2025 },
];

const G = 'security_governance';
const T = 'threat_data_sector';
const frameworks = [
  { slug: 'iso-27001', name: 'ISO/IEC 27001', description: 'ISMS and security management', framework_group: G },
  { slug: 'iso-27035', name: 'ISO/IEC 27035', description: 'Incident management', framework_group: G },
  { slug: 'iso-22301', name: 'ISO 22301', description: 'Business continuity', framework_group: G },
  { slug: 'nist-csf', name: 'NIST Cybersecurity Framework', description: 'Identify · Protect · Detect · Respond · Recover', framework_group: G },
  { slug: 'cis-controls', name: 'CIS Controls', description: 'Prioritized security baseline', framework_group: G },
  { slug: 'mitre-attack', name: 'MITRE ATT&CK', description: 'Threat-informed detection mapping', framework_group: T },
  { slug: 'pci-dss', name: 'PCI DSS', description: 'Card-data protection where relevant', framework_group: T },
  { slug: 'soc-2', name: 'SOC 2', description: 'Security, availability & confidentiality where relevant', framework_group: T },
  { slug: 'pdp-privacy-law', name: 'PDP / Privacy Law', description: 'Data protection & breach notification', framework_group: T },
  { slug: 'sector-regulation', name: 'Sector-specific regulation', description: 'Finance, health, energy, telco', framework_group: T },
];

const frameworkMappings = [
  { deliverable: 'Monthly SOC Report', iso_nist_evidence: 'Security monitoring evidence (ISO 27001 A.8, NIST Detect)', other_framework_evidence: 'PCI DSS Req 10, 12' },
  { deliverable: 'Incident Register', iso_nist_evidence: 'Incident management evidence (ISO 27035, NIST Respond)', other_framework_evidence: 'PCI DSS Req 12.10' },
  { deliverable: 'Log Source Coverage', iso_nist_evidence: 'Logging & monitoring evidence (ISO 27001 A.8, NIST Detect)', other_framework_evidence: 'PCI DSS Req 10.2/10.3' },
  { deliverable: 'Privileged Access Anomaly Report', iso_nist_evidence: 'Access control evidence (ISO 27001 A.5, NIST Protect)', other_framework_evidence: 'PCI DSS Req 7, 8' },
  { deliverable: 'Vulnerability Tracker', iso_nist_evidence: 'Vulnerability management evidence (ISO 27001 A.8, NIST Identify)', other_framework_evidence: 'PCI DSS Req 6, 11' },
  { deliverable: 'Attack Surface Monitoring', iso_nist_evidence: 'External exposure evidence (ISO 27001 A.8, NIST Identify)', other_framework_evidence: 'CIS Controls' },
  { deliverable: 'Threat Intelligence Report', iso_nist_evidence: 'Threat-informed risk management (NIST Identify, MITRE ATT&CK)', other_framework_evidence: 'CIS Controls' },
  { deliverable: 'Executive Cyber Posture Report', iso_nist_evidence: 'Governance & continual improvement (ISO 27001 A.5, NIST Govern)', other_framework_evidence: 'SOC 2 CC1' },
];

module.exports = { insights, statistics, frameworks, frameworkMappings };
