'use strict';
function createOperationsController(svc) {
  return {
    cycle: () => ({ message: 'Security operations cycle retrieved.', data: svc.cycle() }),
    incidentWorkflow: () => ({ message: 'Incident workflow retrieved.', data: svc.incidentWorkflow() }),
    onboarding: () => ({ message: '90-day onboarding retrieved.', data: svc.onboarding(), meta: { note: svc.onboardingNote() } }),
    deploymentModels: () => ({ message: 'Deployment models retrieved.', data: svc.deploymentModels(), meta: { note: svc.deploymentNote() } }),
    metrics: () => ({ message: 'Success metrics retrieved.', data: svc.metrics(), meta: { note: svc.metricsNote() } }),
    socComparison: () => ({ message: 'Internal SOC vs Vyantric comparison retrieved.', data: svc.socComparison(), meta: { note: svc.socComparisonNote() } }),
    architecture: () => ({ message: 'Technology architecture retrieved.', data: svc.architecture() }),
    roadmap: () => ({ message: '12-month maturity roadmap retrieved.', data: svc.roadmap(), meta: { note: svc.roadmapNote() } }),
  };
}
module.exports = { createOperationsController };
