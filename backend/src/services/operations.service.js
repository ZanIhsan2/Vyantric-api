'use strict';

function createOperationsService(repo) {
  return {
    cycle: () => ({
      stages: repo.cycleStages(),
      deliverables: { per_case: repo.deliverables('per_case'), per_period: repo.deliverables('per_period') },
      flow: 'Raw alert → Validated case → Executive report → Control improvement.',
    }),
    incidentWorkflow: () => ({ steps: repo.incidentWorkflow(), note: repo.note('workflow') }),
    onboarding: () => ({
      duration_days: 90,
      optional_pre_step: {
        name: '2-Week Cyber Resilience Assessment',
        description: repo.note('assessment'),
        scope: repo.assessmentScopeSteps(),
      },
      phases: repo.onboardingPhases(),
    }),
    onboardingNote: () => repo.note('onboarding'),
    deploymentModels: () => repo.deploymentModels(),
    deploymentNote: () => repo.note('deployment'),
    metrics() {
      const out = {};
      for (const m of repo.successMetrics()) (out[m.category] ||= []).push(m.name);
      return Object.entries(out).map(([category, items]) => ({ category, items }));
    },
    metricsNote: () => repo.note('metrics'),
    socComparison: () => ({
      rows: repo.socComparisons(),
      highlights: { deployment: '90-Day faster deployment', cost_model: 'Opex model — predictable, scalable cost' },
    }),
    socComparisonNote: () => repo.note('soc_comparison'),
    architecture: () => ({
      layers: repo.architectureLayers(),
      data_sources: { telemetry: repo.dataSources('telemetry'), integrations: repo.dataSources('integration') },
      notes: { architecture: repo.note('architecture'), integrations: repo.note('integrations') },
    }),
    roadmap: () => ({ phases: repo.roadmapPhases() }),
    roadmapNote: () => repo.note('roadmap'),
  };
}
module.exports = { createOperationsService };
