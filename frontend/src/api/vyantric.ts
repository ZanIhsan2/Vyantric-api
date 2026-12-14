import { apiClient } from './client';
import type {
  AddOnItem,
  AssessmentOptionsData,
  AssessmentPayload,
  AssessmentRecord,
  CommercialTermsData,
  CompanyProfileData,
  ContactItem,
  DeploymentModelItem,
  FrameworksData,
  IndustriesData,
  IncidentWorkflowData,
  LandscapeData,
  OnboardingData,
  ScenarioItem,
  SecurityCycleData,
  ServiceItem,
  ServicePackage,
  SlaData,
  SocComparisonData,
  SuccessMetricGroup,
} from '../types/api';

export const vyantricApi = {
  getCompanyProfile: (signal?: AbortSignal) =>
    apiClient.get<CompanyProfileData>('/api/company', signal),

  getContacts: (signal?: AbortSignal) =>
    apiClient.get<ContactItem[]>('/api/company/contact', signal),

  getServices: (signal?: AbortSignal) =>
    apiClient.get<ServiceItem[]>('/api/services', signal),

  getLandscape: (signal?: AbortSignal) =>
    apiClient.get<LandscapeData>('/api/landscape', signal),

  getFrameworks: (signal?: AbortSignal) =>
    apiClient.get<FrameworksData>('/api/frameworks', signal),

  getPackages: (signal?: AbortSignal) =>
    apiClient.get<ServicePackage[]>('/api/packages', signal),

  getAddOns: (signal?: AbortSignal) =>
    apiClient.get<AddOnItem[]>('/api/add-ons', signal),

  getCommercialTerms: (signal?: AbortSignal) =>
    apiClient.get<CommercialTermsData>('/api/commercial-terms', signal),

  getSla: (signal?: AbortSignal) =>
    apiClient.get<SlaData>('/api/sla', signal),

  getSecurityCycle: (signal?: AbortSignal) =>
    apiClient.get<SecurityCycleData>('/api/security-cycle', signal),

  getIncidentWorkflow: (signal?: AbortSignal) =>
    apiClient.get<IncidentWorkflowData>('/api/incident-workflow', signal),

  getOnboarding: (signal?: AbortSignal) =>
    apiClient.get<OnboardingData>('/api/onboarding', signal),

  getDeploymentModels: (signal?: AbortSignal) =>
    apiClient.get<DeploymentModelItem[]>('/api/deployment-models', signal),

  getSuccessMetrics: (signal?: AbortSignal) =>
    apiClient.get<SuccessMetricGroup[]>('/api/success-metrics', signal),

  getSocComparison: (signal?: AbortSignal) =>
    apiClient.get<SocComparisonData>('/api/soc-comparison', signal),

  getIndustries: (signal?: AbortSignal) =>
    apiClient.get<IndustriesData>('/api/industries', signal),

  getScenarios: (signal?: AbortSignal) =>
    apiClient.get<ScenarioItem[]>('/api/scenarios', signal),

  getAssessmentOptions: (signal?: AbortSignal) =>
    apiClient.get<AssessmentOptionsData>('/api/assessments/options', signal),

  submitAssessment: (payload: AssessmentPayload) =>
    apiClient.post<AssessmentRecord, AssessmentPayload>('/api/assessments', payload),
};
