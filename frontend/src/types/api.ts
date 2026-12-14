export interface ApiSuccessEnvelope<T, M = { note?: string | null }> {
  success: true;
  message: string;
  data: T;
  meta?: M;
}

export interface ApiFieldError {
  field?: string;
  message: string;
}

export interface ApiErrorEnvelope {
  success: false;
  message: string;
  errors: ApiFieldError[];
}

export interface ContactItem {
  type: 'person' | 'office' | string;
  name: string;
  organization: string;
  email: string | null;
  phone: string | null;
  address: string | null;
}

export interface PillarItem {
  slug: string;
  name: string;
  description: string;
}

export interface DifferentiatorItem {
  slug: string;
  title: string;
  description: string;
}

export interface CompanyProfileData {
  id: number;
  name: string;
  tagline: string;
  category: string;
  services_summary: string;
  badges: string[];
  positioning: string;
  about: string;
  mission: string;
  ownership_statement: string;
  technology_statement: string;
  ideal_client: string;
  pillars: PillarItem[];
  differentiators: DifferentiatorItem[];
  contacts: ContactItem[];
}

export interface ServiceItem {
  slug: string;
  name: string;
  summary: string;
}

export interface InsightItem {
  title: string;
  description: string;
  highlight: string | null;
}

export interface StatisticItem {
  value: string;
  label: string;
  source: string;
  source_year: number;
}

export interface LandscapeData {
  the_shift: InsightItem[];
  attack_surface: InsightItem[];
  the_stakes: {
    statistics: StatisticItem[];
    note: string | null;
  };
  the_cost: InsightItem[];
  the_gap: InsightItem[];
}

export interface FrameworkItem {
  slug: string;
  name: string;
  description: string;
  group: 'security_governance' | 'threat_data_sector' | string;
}

export interface FrameworksData {
  security_governance: FrameworkItem[];
  threat_data_sector: FrameworkItem[];
}

export interface PackageLimits {
  endpoints: number | null;
  log_sources: number | null;
  packet_capture_retention_days: number | null;
  note: string | null;
}

export interface ServicePackage {
  slug: string;
  name: string;
  target_audience: string;
  inherits_from: string | null;
  includes_tier: string | null;
  limits: PackageLimits;
  features: string[];
  all_features: string[];
  same_contractual_sla: boolean;
}

export interface AddOnItem {
  slug: string;
  name: string;
  billing_basis: string;
  applies_when: string;
  surcharge_percent: number | null;
}

export interface CommercialTermsData {
  included_in_tier_price: string[];
  billed_separately: string[];
  not_included: string[];
  site_definition: string | null;
}

export interface SlaTargetValue {
  text: string;
  value: number | null;
  unit: string | null;
}

export interface SlaCommitment {
  service: string;
  measurement: string;
  targets: {
    low?: SlaTargetValue;
    medium?: SlaTargetValue;
    high?: SlaTargetValue;
    all?: SlaTargetValue;
  };
}

export interface SlaData {
  applies_to_all_tiers: boolean;
  commitments: SlaCommitment[];
  sla_credits: string;
}

export interface CycleStage {
  step: number;
  name: string;
  description: string;
}

export interface SecurityCycleData {
  stages: CycleStage[];
  deliverables: {
    per_case: string[];
    per_period: string[];
  };
  flow: string;
}

export interface IncidentWorkflowStep {
  step: number;
  name: string;
  description: string;
}

export interface IncidentWorkflowData {
  steps: IncidentWorkflowStep[];
  note: string | null;
}

export interface OnboardingPhase {
  step: number;
  name: string;
  day_start: number;
  day_end: number;
  activities: string[];
}

export interface AssessmentScopeStep {
  step: number;
  name: string;
}

export interface OnboardingData {
  duration_days: number;
  optional_pre_step: {
    name: string;
    description: string | null;
    scope: AssessmentScopeStep[];
  };
  phases: OnboardingPhase[];
}

export interface DeploymentModelItem {
  slug: string;
  name: string;
  operated_by: string;
  description: string;
}

export interface SuccessMetricGroup {
  category: string;
  items: string[];
}

export interface SocComparisonRow {
  aspect: string;
  internal_soc: string;
  vyantric: string;
}

export interface SocComparisonData {
  rows: SocComparisonRow[];
  highlights: {
    deployment: string;
    cost_model: string;
  };
}

export interface ScenarioItem {
  slug: string;
  title: string;
  industry: string | null;
  problem: string;
  solution: string;
  result: string;
}

export interface IndustryItem {
  slug: string;
  name: string;
  description: string;
  scenarios: ScenarioItem[];
}

export interface IndustriesData {
  industries: IndustryItem[];
  ideal_client: string;
}

export interface AssessmentOptionsData {
  duration: string;
  description: string | null;
  scope: AssessmentScopeStep[];
  fields: {
    industry: string[];
    interested_package: string[];
    deployment_model: string[];
    endpoint_count: { min: number; max: number };
    site_count: { min: number; max: number; default: number };
    message: { min_length: number; max_length: number };
  };
  statuses: string[];
}

export interface AssessmentPayload {
  full_name: string;
  email: string;
  phone?: string;
  company_name: string;
  job_title?: string;
  industry: string;
  endpoint_count: number;
  site_count?: number;
  interested_package?: string;
  deployment_model?: string;
  message: string;
  privacy_consent: boolean;
}

export interface AssessmentRecord {
  id: number;
  reference: string;
  full_name: string;
  email: string;
  phone: string | null;
  company_name: string;
  job_title: string | null;
  industry: string;
  endpoint_count: number;
  site_count: number;
  interested_package: string;
  deployment_model: string | null;
  message: string;
  privacy_consent: boolean;
  status: string;
  created_at: string;
}
