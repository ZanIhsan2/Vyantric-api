import { useState } from 'react';
import { vyantricApi } from './api/vyantric';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { useApiQuery } from './hooks/useApiQuery';
import { AssessmentSection } from './sections/AssessmentSection';
import { HeroSection } from './sections/HeroSection';
import { IndustriesSection } from './sections/IndustriesSection';
import { LandscapeSection } from './sections/LandscapeSection';
import { OfferingsSection } from './sections/OfferingsSection';
import { OperationsSection } from './sections/OperationsSection';
import { SlaMetricsSection } from './sections/SlaMetricsSection';

function VyantricPage() {
  const [preselectedPackage, setPreselectedPackage] = useState<string | null>(null);

  const companyQuery = useApiQuery(vyantricApi.getCompanyProfile);
  const contactsQuery = useApiQuery(vyantricApi.getContacts);
  const landscapeQuery = useApiQuery(vyantricApi.getLandscape);
  const socComparisonQuery = useApiQuery(vyantricApi.getSocComparison);
  const servicesQuery = useApiQuery(vyantricApi.getServices);
  const deploymentQuery = useApiQuery(vyantricApi.getDeploymentModels);
  const packagesQuery = useApiQuery(vyantricApi.getPackages);
  const addOnsQuery = useApiQuery(vyantricApi.getAddOns);
  const commercialTermsQuery = useApiQuery(vyantricApi.getCommercialTerms);
  const cycleQuery = useApiQuery(vyantricApi.getSecurityCycle);
  const workflowQuery = useApiQuery(vyantricApi.getIncidentWorkflow);
  const onboardingQuery = useApiQuery(vyantricApi.getOnboarding);
  const slaQuery = useApiQuery(vyantricApi.getSla);
  const metricsQuery = useApiQuery(vyantricApi.getSuccessMetrics);
  const frameworksQuery = useApiQuery(vyantricApi.getFrameworks);
  const industriesQuery = useApiQuery(vyantricApi.getIndustries);
  const scenariosQuery = useApiQuery(vyantricApi.getScenarios);
  const optionsQuery = useApiQuery(vyantricApi.getAssessmentOptions);

  const handleSelectPackage = (slug: string) => {
    setPreselectedPackage(slug);
    document.getElementById('assessment')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar companyName={companyQuery.data?.name} />

      <main>
        <HeroSection
          profile={companyQuery.data}
          loading={companyQuery.loading}
          error={companyQuery.error}
          onRetry={companyQuery.retry}
        />

        <LandscapeSection
          landscape={landscapeQuery.data}
          differentiators={companyQuery.data?.differentiators ?? []}
          socComparison={socComparisonQuery.data}
          socComparisonNote={socComparisonQuery.meta?.note}
          loading={landscapeQuery.loading}
          error={landscapeQuery.error}
          onRetry={landscapeQuery.retry}
        />

        <OfferingsSection
          services={servicesQuery.data ?? []}
          deploymentModels={deploymentQuery.data ?? []}
          packages={packagesQuery.data ?? []}
          packagesNote={packagesQuery.meta?.note}
          addOns={addOnsQuery.data ?? []}
          addOnsNote={addOnsQuery.meta?.note}
          commercialTerms={commercialTermsQuery.data}
          loading={packagesQuery.loading}
          error={packagesQuery.error || servicesQuery.error}
          onRetry={() => {
            packagesQuery.retry();
            servicesQuery.retry();
            addOnsQuery.retry();
            commercialTermsQuery.retry();
          }}
          onSelectPackage={handleSelectPackage}
        />

        <OperationsSection
          cycle={cycleQuery.data}
          incidentWorkflow={workflowQuery.data}
          onboarding={onboardingQuery.data}
          onboardingNote={onboardingQuery.meta?.note}
          loading={cycleQuery.loading || onboardingQuery.loading}
          error={cycleQuery.error || onboardingQuery.error}
          onRetry={() => {
            cycleQuery.retry();
            workflowQuery.retry();
            onboardingQuery.retry();
          }}
        />

        <SlaMetricsSection
          sla={slaQuery.data}
          slaNote={slaQuery.meta?.note}
          metrics={metricsQuery.data ?? []}
          metricsNote={metricsQuery.meta?.note}
          frameworks={frameworksQuery.data}
          loading={slaQuery.loading}
          error={slaQuery.error}
          onRetry={() => {
            slaQuery.retry();
            metricsQuery.retry();
            frameworksQuery.retry();
          }}
        />

        <IndustriesSection
          industriesData={industriesQuery.data}
          scenarios={scenariosQuery.data ?? []}
          loading={industriesQuery.loading || scenariosQuery.loading}
          error={industriesQuery.error || scenariosQuery.error}
          onRetry={() => {
            industriesQuery.retry();
            scenariosQuery.retry();
          }}
        />

        <AssessmentSection
          options={optionsQuery.data}
          loadingOptions={optionsQuery.loading}
          optionsError={optionsQuery.error}
          onRetryOptions={optionsQuery.retry}
          preselectedPackage={preselectedPackage}
        />
      </main>

      <Footer profile={companyQuery.data} contacts={contactsQuery.data} />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <VyantricPage />
    </ErrorBoundary>
  );
}
