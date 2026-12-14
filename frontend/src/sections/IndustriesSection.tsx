import { useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, Wrench } from 'lucide-react';
import type { ApiError } from '../api/client';
import { SectionHeader } from '../components/SectionHeader';
import { EmptyState, ErrorBanner, SectionSkeleton } from '../components/StateViews';
import type { IndustriesData, ScenarioItem } from '../types/api';

interface IndustriesSectionProps {
  industriesData: IndustriesData | null;
  scenarios: ScenarioItem[];
  loading: boolean;
  error: ApiError | null;
  onRetry: () => void;
}

export function IndustriesSection({
  industriesData,
  scenarios,
  loading,
  error,
  onRetry,
}: IndustriesSectionProps) {
  const [selectedFilter, setSelectedFilter] = useState<string>('all');

  const filterTabs = useMemo(() => {
    const base = [{ slug: 'all', label: 'All Published Scenarios' }];
    const industryTabs = (industriesData?.industries ?? []).map((ind) => ({
      slug: ind.slug,
      label: ind.name,
    }));
    const hasCrossIndustry = scenarios.some((s) => !s.industry);
    if (hasCrossIndustry) {
      industryTabs.push({ slug: 'enterprise-group', label: 'Enterprise Group' });
    }
    return [...base, ...industryTabs];
  }, [industriesData, scenarios]);

  const filteredScenarios = useMemo(() => {
    if (selectedFilter === 'all') return scenarios;
    if (selectedFilter === 'enterprise-group') {
      return scenarios.filter((s) => s.industry === null || s.slug === 'enterprise-group');
    }
    return scenarios.filter((s) => s.industry === selectedFilter);
  }, [scenarios, selectedFilter]);

  const activeIndustryInfo = industriesData?.industries.find(
    (ind) => ind.slug === selectedFilter,
  );

  return (
    <section id="industries" className="border-t border-slate-200 bg-white py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="05 · Industry Scenarios"
          title="Real-World Operational Scenarios"
          subtitle="How Vyantric addresses sector-specific threat vectors with clear Problem, Solution, and Result outcomes."
        />

        {error && (
          <div className="mt-8">
            <ErrorBanner error={error} onRetry={onRetry} />
          </div>
        )}

        {loading && scenarios.length === 0 ? (
          <div className="mt-12">
            <SectionSkeleton rows={3} />
          </div>
        ) : (
          <div className="mt-10 space-y-10">
            {/* Industry Filter Tabs */}
            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter scenarios by industry">
              {filterTabs.map((tab) => {
                const isActive = selectedFilter === tab.slug;
                return (
                  <button
                    key={tab.slug}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setSelectedFilter(tab.slug)}
                    className={`rounded-full px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                      isActive
                        ? 'bg-brand-600 text-white shadow-sm'
                        : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {activeIndustryInfo && (
              <div className="rounded-2xl border border-brand-200 bg-brand-50/50 p-5">
                <h3 className="text-base font-bold text-slate-900">{activeIndustryInfo.name}</h3>
                <p className="mt-1 text-sm text-slate-700">{activeIndustryInfo.description}</p>
              </div>
            )}

            {/* Scenario Cards */}
            {filteredScenarios.length > 0 ? (
              <div className="grid gap-6 lg:grid-cols-3">
                {filteredScenarios.map((scenario) => (
                  <article
                    key={scenario.slug}
                    className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-slate-50/60 p-7 shadow-sm"
                  >
                    <div>
                      <span className="font-mono text-xs font-semibold uppercase tracking-wider text-brand-600">
                        {scenario.industry ? scenario.industry.replace(/-/g, ' ') : 'Cross-Entity'}
                      </span>
                      <h3 className="mt-2 text-xl font-extrabold text-slate-900">
                        {scenario.title}
                      </h3>

                      <div className="mt-6 space-y-4">
                        <div className="rounded-xl border border-rose-200/80 bg-white p-4">
                          <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-rose-600">
                            <AlertCircle className="h-3.5 w-3.5" />
                            Problem
                          </div>
                          <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                            {scenario.problem}
                          </p>
                        </div>

                        <div className="rounded-xl border border-brand-200/80 bg-white p-4">
                          <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-brand-600">
                            <Wrench className="h-3.5 w-3.5" />
                            Solution
                          </div>
                          <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                            {scenario.solution}
                          </p>
                        </div>

                        <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/60 p-4">
                          <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Result
                          </div>
                          <p className="mt-1.5 text-sm font-medium leading-relaxed text-slate-800">
                            {scenario.result}
                          </p>
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <EmptyState
                title="No Published Case Scenario for This Sector Yet"
                description="Vyantric supports this industry with tailored SOC/MDR operations. Contact our team or request a 2-Week Cyber Resilience Assessment for sector-specific references."
              />
            )}
          </div>
        )}
      </div>
    </section>
  );
}
