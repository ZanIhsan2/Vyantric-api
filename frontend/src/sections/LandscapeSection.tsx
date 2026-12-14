import { AlertTriangle, Check, ShieldAlert, TrendingUp, X } from 'lucide-react';
import type { ApiError } from '../api/client';
import { SectionHeader } from '../components/SectionHeader';
import { ErrorBanner, SectionSkeleton } from '../components/StateViews';
import type {
  DifferentiatorItem,
  LandscapeData,
  SocComparisonData,
} from '../types/api';

interface LandscapeSectionProps {
  landscape: LandscapeData | null;
  differentiators: DifferentiatorItem[];
  socComparison: SocComparisonData | null;
  socComparisonNote?: string | null;
  loading: boolean;
  error: ApiError | null;
  onRetry: () => void;
}

export function LandscapeSection({
  landscape,
  differentiators,
  socComparison,
  socComparisonNote,
  loading,
  error,
  onRetry,
}: LandscapeSectionProps) {
  return (
    <section id="landscape" className="bg-white py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="01 · Threat Landscape & Mandate"
          title="Why Continuous Security Operations Matter Now"
          subtitle="Attackers operate around the clock across expanding cloud, identity, API, and OT surfaces. Internal teams need an accountable partner—not another noisy dashboard."
        />

        {error && (
          <div className="mt-8">
            <ErrorBanner error={error} onRetry={onRetry} />
          </div>
        )}

        {loading && !landscape ? (
          <div className="mt-12">
            <SectionSkeleton rows={3} />
          </div>
        ) : (
          landscape && (
            <div className="mt-14 space-y-16">
              {/* The Shift */}
              <div>
                <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-500">
                  The Shift
                </h3>
                <div className="mt-4 grid gap-6 md:grid-cols-3">
                  {landscape.the_shift.map((item) => (
                    <div
                      key={item.title}
                      className="rounded-2xl border border-slate-200 bg-slate-50 p-6"
                    >
                      {item.highlight && (
                        <span className="inline-block rounded-lg bg-brand-600 px-3 py-1 font-mono text-sm font-bold text-white">
                          {item.highlight}
                        </span>
                      )}
                      <h4 className="mt-4 text-lg font-bold text-slate-900">{item.title}</h4>
                      <p className="mt-2 text-sm leading-relaxed text-slate-600">
                        {item.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* The Stakes (IBM / Verizon Benchmarks) */}
              <div className="rounded-3xl bg-brand-950 p-8 text-white sm:p-10">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                  <div>
                    <p className="font-mono text-xs font-semibold uppercase tracking-wider text-brand-200">
                      The Stakes
                    </p>
                    <h3 className="mt-2 text-2xl font-bold text-white">
                      Global & APAC Breach Benchmarks
                    </h3>
                  </div>
                  <TrendingUp className="h-6 w-6 text-brand-400" />
                </div>

                <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                  {landscape.the_stakes.statistics.map((stat) => (
                    <div
                      key={stat.label}
                      className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5"
                    >
                      <p className="font-mono text-3xl font-extrabold text-brand-200">
                        {stat.value}
                      </p>
                      <p className="mt-2 text-sm font-medium text-slate-200">{stat.label}</p>
                      <p className="mt-3 font-mono text-[11px] text-slate-400">
                        {stat.source} ({stat.source_year})
                      </p>
                    </div>
                  ))}
                </div>
                {landscape.the_stakes.note && (
                  <p className="mt-6 text-xs text-slate-400">{landscape.the_stakes.note}</p>
                )}
              </div>

              {/* Attack Surface + The Cost + The Gap */}
              <div className="grid gap-8 lg:grid-cols-3">
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-brand-600">
                    <ShieldAlert className="h-4 w-4" />
                    The Attack Surface
                  </div>
                  <ul className="mt-5 space-y-4">
                    {landscape.attack_surface.map((item) => (
                      <li key={item.title} className="border-b border-slate-100 pb-3 last:border-0 last:pb-0">
                        <p className="font-semibold text-slate-900">{item.title}</p>
                        <p className="mt-1 text-sm text-slate-600">{item.description}</p>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-rose-600">
                    <AlertTriangle className="h-4 w-4" />
                    The Cost of Inaction
                  </div>
                  <ul className="mt-5 space-y-3">
                    {landscape.the_cost.map((item) => (
                      <li key={item.title} className="flex items-start gap-2.5 text-sm">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500" />
                        <div>
                          <span className="font-semibold text-slate-900">{item.title}: </span>
                          <span className="text-slate-600">{item.description}</span>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-amber-600">
                    <X className="h-4 w-4" />
                    The Operations Gap
                  </div>
                  <ul className="mt-5 space-y-4">
                    {landscape.the_gap.map((item) => (
                      <li key={item.title} className="border-b border-slate-100 pb-3 last:border-0 last:pb-0">
                        <p className="font-semibold text-slate-900">{item.title}</p>
                        <p className="mt-1 text-sm text-slate-600">{item.description}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )
        )}

        {/* Why Vyantric / More Than an MSSP */}
        {differentiators.length > 0 && (
          <div className="mt-20">
            <h3 className="text-2xl font-extrabold text-slate-900">
              Why Vyantric — More Than an MSSP
            </h3>
            <p className="mt-2 max-w-2xl text-sm text-slate-600">
              Built to close the operations gap with clear accountability, vendor neutrality, and audit-grade evidence.
            </p>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {differentiators.map((diff) => (
                <div
                  key={diff.slug}
                  className="rounded-2xl border border-slate-200 bg-slate-50/60 p-6 transition hover:border-brand-200 hover:bg-white hover:shadow-md"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600/10 text-brand-600">
                    <Check className="h-4 w-4" />
                  </div>
                  <h4 className="mt-4 text-base font-bold text-slate-900">{diff.title}</h4>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{diff.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Internal SOC vs Vyantric */}
        {socComparison && (
          <div className="mt-20">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <h3 className="text-2xl font-extrabold text-slate-900">
                  Internal SOC vs. Vyantric
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  {socComparison.highlights.deployment} · {socComparison.highlights.cost_model}
                </p>
              </div>
            </div>

            <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200 shadow-sm">
              <table className="w-full min-w-[600px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-100/80 text-xs uppercase tracking-wider text-slate-600">
                    <th className="px-6 py-4 font-semibold">Dimension</th>
                    <th className="px-6 py-4 font-semibold">Internal SOC</th>
                    <th className="bg-brand-50 px-6 py-4 font-semibold text-brand-700">Vyantric</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {socComparison.rows.map((row) => (
                    <tr key={row.aspect}>
                      <td className="px-6 py-4 font-semibold text-slate-900">{row.aspect}</td>
                      <td className="px-6 py-4 text-slate-600">{row.internal_soc}</td>
                      <td className="bg-brand-50/40 px-6 py-4 font-semibold text-brand-700">
                        {row.vyantric}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {socComparisonNote && (
              <p className="mt-3 text-xs text-slate-500">{socComparisonNote}</p>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
