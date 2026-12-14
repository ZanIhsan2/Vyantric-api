import { Activity, Award, Clock, ShieldCheck } from 'lucide-react';
import type { ApiError } from '../api/client';
import { SectionHeader } from '../components/SectionHeader';
import { ErrorBanner, SectionSkeleton } from '../components/StateViews';
import type { FrameworksData, SlaData, SuccessMetricGroup } from '../types/api';

interface SlaMetricsSectionProps {
  sla: SlaData | null;
  slaNote?: string | null;
  metrics: SuccessMetricGroup[];
  metricsNote?: string | null;
  frameworks: FrameworksData | null;
  loading: boolean;
  error: ApiError | null;
  onRetry: () => void;
}

export function SlaMetricsSection({
  sla,
  slaNote,
  metrics,
  metricsNote,
  frameworks,
  loading,
  error,
  onRetry,
}: SlaMetricsSectionProps) {
  const severityCommitments =
    sla?.commitments.filter((c) => c.targets.high || c.targets.medium || c.targets.low) ?? [];
  const operationalCommitments =
    sla?.commitments.filter((c) => c.targets.all && !c.targets.high) ?? [];

  return (
    <section id="sla" className="border-t border-slate-200 bg-slate-50 py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="04 · Contractual SLA & Success Metrics"
          title="Measurable Commitments Across Every Tier"
          subtitle="Every engagement—Essential, Pro, and Sovereign—is governed by identical contractual SLAs with service credits and transparent KPIs."
        />

        {error && (
          <div className="mt-8">
            <ErrorBanner error={error} onRetry={onRetry} />
          </div>
        )}

        {loading && !sla ? (
          <div className="mt-12">
            <SectionSkeleton rows={3} />
          </div>
        ) : (
          <div className="mt-14 space-y-16">
            {/* SLA Section */}
            {sla && (
              <div className="space-y-8">
                {/* Severity-Based SLA Table */}
                <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
                  <div className="flex flex-col justify-between gap-2 border-b border-slate-200 px-6 py-4 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-2">
                      <Clock className="h-5 w-5 text-brand-600" />
                      <h3 className="text-lg font-bold text-slate-900">
                        Security Monitoring & Analysis SLA
                      </h3>
                    </div>
                    <span className="rounded-full bg-emerald-50 px-3 py-1 font-mono text-xs font-semibold text-emerald-700">
                      {sla.sla_credits}
                    </span>
                  </div>

                  <table className="w-full min-w-[600px] border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-600">
                        <th className="px-6 py-3.5 font-semibold">Measurement</th>
                        <th className="px-6 py-3.5 font-semibold text-rose-700">High Severity</th>
                        <th className="px-6 py-3.5 font-semibold text-amber-700">Medium Severity</th>
                        <th className="px-6 py-3.5 font-semibold text-slate-600">Low Severity</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {severityCommitments.map((row) => (
                        <tr key={row.measurement}>
                          <td className="px-6 py-4 font-semibold text-slate-900">
                            {row.measurement}
                          </td>
                          <td className="px-6 py-4 font-mono font-bold text-rose-700">
                            {row.targets.high?.text ?? '—'}
                          </td>
                          <td className="px-6 py-4 font-mono font-semibold text-amber-700">
                            {row.targets.medium?.text ?? '—'}
                          </td>
                          <td className="px-6 py-4 font-mono text-slate-700">
                            {row.targets.low?.text ?? '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Operational & Availability SLA Cards */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                  {operationalCommitments.map((item) => (
                    <div
                      key={`${item.service}-${item.measurement}`}
                      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                    >
                      <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        {item.service}
                      </p>
                      <p className="mt-1 text-sm font-semibold text-slate-800">
                        {item.measurement}
                      </p>
                      <p className="mt-3 font-mono text-xl font-extrabold text-brand-600">
                        {item.targets.all?.text ?? '—'}
                      </p>
                    </div>
                  ))}
                </div>
                {slaNote && <p className="text-xs text-slate-500">{slaNote}</p>}
              </div>
            )}

            {/* Success Metrics */}
            {metrics.length > 0 && (
              <div>
                <div className="flex items-center gap-2">
                  <Activity className="h-5 w-5 text-brand-600" />
                  <h3 className="text-2xl font-extrabold text-slate-900">
                    Operational Success Metrics
                  </h3>
                </div>
                {metricsNote && <p className="mt-1 text-sm text-slate-600">{metricsNote}</p>}

                <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                  {metrics.map((group) => (
                    <div
                      key={group.category}
                      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                    >
                      <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-brand-600">
                        {group.category}
                      </h4>
                      <ul className="mt-4 space-y-2.5 text-sm text-slate-700">
                        {group.items.map((item) => (
                          <li key={item} className="flex items-start gap-2">
                            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Supported Frameworks */}
            {frameworks && (
              <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
                <div className="flex items-center gap-2">
                  <Award className="h-5 w-5 text-brand-600" />
                  <h3 className="text-xl font-bold text-slate-900">
                    Compliance & Threat Frameworks Supported
                  </h3>
                </div>
                <div className="mt-6 grid gap-8 md:grid-cols-2">
                  <div>
                    <p className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Security & Governance
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {frameworks.security_governance.map((fw) => (
                        <span
                          key={fw.slug}
                          title={fw.description}
                          className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800"
                        >
                          {fw.name}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Threat, Data & Sector Regulation
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {frameworks.threat_data_sector.map((fw) => (
                        <span
                          key={fw.slug}
                          title={fw.description}
                          className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800"
                        >
                          {fw.name}
                        </span>
                      ))}
                    </div>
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
