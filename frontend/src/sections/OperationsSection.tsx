import { useState } from 'react';
import { ArrowRight, CalendarClock, CheckCircle2, ClipboardCheck, Workflow } from 'lucide-react';
import type { ApiError } from '../api/client';
import { SectionHeader } from '../components/SectionHeader';
import { ErrorBanner, SectionSkeleton } from '../components/StateViews';
import type {
  IncidentWorkflowData,
  OnboardingData,
  SecurityCycleData,
} from '../types/api';

interface OperationsSectionProps {
  cycle: SecurityCycleData | null;
  incidentWorkflow: IncidentWorkflowData | null;
  onboarding: OnboardingData | null;
  onboardingNote?: string | null;
  loading: boolean;
  error: ApiError | null;
  onRetry: () => void;
}

export function OperationsSection({
  cycle,
  incidentWorkflow,
  onboarding,
  onboardingNote,
  loading,
  error,
  onRetry,
}: OperationsSectionProps) {
  const [activePhaseStep, setActivePhaseStep] = useState<number>(1);
  const [showIncidentSteps, setShowIncidentSteps] = useState<boolean>(false);

  const selectedPhase =
    onboarding?.phases.find((p) => p.step === activePhaseStep) ?? onboarding?.phases[0];

  return (
    <section id="operations" className="border-t border-slate-200 bg-white py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="03 · Security Operations & Onboarding"
          title="Continuous Security Cycle & 90-Day Onboarding"
          subtitle="Every alert flows through a disciplined validation, investigation, and reporting loop—backed by a structured 90-day onboarding roadmap."
        />

        {error && (
          <div className="mt-8">
            <ErrorBanner error={error} onRetry={onRetry} />
          </div>
        )}

        {loading && !cycle && !onboarding ? (
          <div className="mt-12">
            <SectionSkeleton rows={3} />
          </div>
        ) : (
          <div className="mt-14 space-y-16">
            {/* Security Cycle */}
            {cycle && (
              <div>
                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                  <h3 className="text-xl font-bold text-slate-900">
                    Continuous Security Operations Cycle
                  </h3>
                  <span className="font-mono text-xs font-medium text-brand-600">
                    {cycle.flow}
                  </span>
                </div>

                <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
                  {cycle.stages.map((stage, idx) => (
                    <div
                      key={stage.step}
                      className="relative rounded-2xl border border-slate-200 bg-slate-50 p-5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-brand-600">
                          0{stage.step}
                        </span>
                        {idx < cycle.stages.length - 1 && (
                          <ArrowRight className="hidden h-4 w-4 text-slate-400 lg:block" />
                        )}
                      </div>
                      <h4 className="mt-3 text-base font-bold text-slate-900">{stage.name}</h4>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                        {stage.description}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Deliverables Per Case / Per Period */}
                <div className="mt-8 grid gap-6 md:grid-cols-2">
                  <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                    <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-brand-600">
                      Deliverables — Per Validated Case
                    </h4>
                    <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                      {cycle.deliverables.per_case.map((item) => (
                        <li key={item} className="flex items-start gap-2 text-sm text-slate-700">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                    <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-brand-600">
                      Deliverables — Per Reporting Period
                    </h4>
                    <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                      {cycle.deliverables.per_period.map((item) => (
                        <li key={item} className="flex items-start gap-2 text-sm text-slate-700">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {/* 10-Step Incident Workflow */}
            {incidentWorkflow && (
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-2.5">
                    <Workflow className="h-5 w-5 text-brand-600" />
                    <div>
                      <h3 className="text-lg font-bold text-slate-900">
                        10-Step Incident Handling Workflow
                      </h3>
                      {incidentWorkflow.note && (
                        <p className="text-xs text-slate-600">{incidentWorkflow.note}</p>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowIncidentSteps((v) => !v)}
                    className="self-start rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    {showIncidentSteps ? 'Hide 10-Step Flow' : 'View All 10 Steps'}
                  </button>
                </div>

                {showIncidentSteps && (
                  <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                    {incidentWorkflow.steps.map((s) => (
                      <div
                        key={s.step}
                        className="rounded-xl border border-slate-200 bg-white p-4"
                      >
                        <span className="font-mono text-xs font-bold text-brand-600">
                          Step {s.step}
                        </span>
                        <h4 className="mt-1 text-sm font-bold text-slate-900">{s.name}</h4>
                        <p className="mt-1 text-xs text-slate-600">{s.description}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* 90-Day Onboarding Stepper + 2-Week Assessment Pre-Step */}
            {onboarding && (
              <div>
                <div className="flex items-center gap-2">
                  <CalendarClock className="h-5 w-5 text-brand-600" />
                  <h3 className="text-2xl font-extrabold text-slate-900">
                    {onboarding.duration_days}-Day Structured Onboarding
                  </h3>
                </div>
                {onboardingNote && (
                  <p className="mt-1 text-sm text-slate-600">{onboardingNote}</p>
                )}

                <div className="mt-8 grid gap-8 lg:grid-cols-12">
                  {/* Optional 2-Week Pre-Step */}
                  <div className="rounded-3xl bg-brand-950 p-7 text-white lg:col-span-5">
                    <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-brand-200">
                      <ClipboardCheck className="h-4 w-4" />
                      Optional Pre-Deployment Step
                    </div>
                    <h4 className="mt-3 text-xl font-bold">
                      {onboarding.optional_pre_step.name}
                    </h4>
                    {onboarding.optional_pre_step.description && (
                      <p className="mt-2 text-sm leading-relaxed text-slate-300">
                        {onboarding.optional_pre_step.description}
                      </p>
                    )}

                    <ol className="mt-6 space-y-3">
                      {onboarding.optional_pre_step.scope.map((item) => (
                        <li
                          key={item.step}
                          className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/70 px-4 py-3 text-sm"
                        >
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-600 font-mono text-xs font-bold">
                            {item.step}
                          </span>
                          <span>{item.name}</span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  {/* Interactive 90-Day Stepper */}
                  <div className="rounded-3xl border border-slate-200 bg-slate-50 p-7 lg:col-span-7">
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                      {onboarding.phases.map((phase) => {
                        const active = phase.step === selectedPhase?.step;
                        return (
                          <button
                            key={phase.step}
                            type="button"
                            onClick={() => setActivePhaseStep(phase.step)}
                            className={`rounded-xl border p-3 text-left transition ${
                              active
                                ? 'border-brand-600 bg-white shadow-sm ring-1 ring-brand-600'
                                : 'border-slate-200 bg-white/60 hover:bg-white'
                            }`}
                          >
                            <p className="font-mono text-[11px] font-semibold text-brand-600">
                              Days {phase.day_start}–{phase.day_end}
                            </p>
                            <p className="mt-1 text-sm font-bold text-slate-900">{phase.name}</p>
                          </button>
                        );
                      })}
                    </div>

                    {selectedPhase && (
                      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6">
                        <div className="flex items-center justify-between">
                          <h4 className="text-lg font-extrabold text-slate-900">
                            Phase {selectedPhase.step}: {selectedPhase.name}
                          </h4>
                          <span className="rounded-full bg-brand-50 px-3 py-1 font-mono text-xs font-semibold text-brand-700">
                            Days {selectedPhase.day_start}–{selectedPhase.day_end}
                          </span>
                        </div>
                        <ul className="mt-4 space-y-2.5">
                          {selectedPhase.activities.map((act) => (
                            <li key={act} className="flex items-start gap-2.5 text-sm text-slate-700">
                              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                              <span>{act}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
