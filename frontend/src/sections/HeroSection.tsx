import { ArrowRight, CheckCircle2, Layers, Shield } from 'lucide-react';
import type { ApiError } from '../api/client';
import { ErrorBanner } from '../components/StateViews';
import type { CompanyProfileData } from '../types/api';

interface HeroSectionProps {
  profile: CompanyProfileData | null;
  loading: boolean;
  error: ApiError | null;
  onRetry: () => void;
}

export function HeroSection({ profile, loading, error, onRetry }: HeroSectionProps) {
  return (
    <section id="top" className="relative overflow-hidden bg-brand-950 text-white">
      <div
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'radial-gradient(circle at 20% 20%, rgba(37, 99, 235, 0.35), transparent 45%), radial-gradient(circle at 80% 30%, rgba(5, 150, 105, 0.2), transparent 40%)',
        }}
      />

      <div className="relative mx-auto max-w-7xl px-4 pb-20 pt-16 sm:px-6 sm:pb-24 sm:pt-20 lg:px-8">
        {error && (
          <div className="mb-8">
            <ErrorBanner error={error} onRetry={onRetry} dark />
          </div>
        )}

        <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <div className="flex flex-wrap gap-2">
              {(profile?.badges ?? [
                '24/7 SOC & MDR',
                'Vendor-Agnostic',
                'Evidence-Ready',
                'ASEAN-Based Operations',
              ]).map((badge) => (
                <span
                  key={badge}
                  className="inline-flex items-center gap-1.5 rounded-full border border-brand-500/30 bg-brand-500/10 px-3 py-1 font-mono text-xs font-medium text-brand-200"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-brand-400" />
                  {badge}
                </span>
              ))}
            </div>

            <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
              {profile?.tagline || 'Continuous Cybersecurity Operations, Run for You.'}
            </h1>

            <p className="mt-5 text-lg font-medium text-brand-200 sm:text-xl">
              {profile?.positioning || 'Security is no longer a perimeter. It is continuous trust.'}
            </p>

            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300">
              {profile?.about ||
                'Vyantric is a cybersecurity operations company. We own the client relationship, the SLA, the SOC operation, and the service outcome — end to end.'}
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <a
                href="#assessment"
                className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-brand-600/25 transition hover:bg-brand-500"
              >
                Schedule 2-Week Assessment
                <ArrowRight className="h-4 w-4" />
              </a>
              <a
                href="#offerings"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/70 px-6 py-3.5 text-sm font-semibold text-slate-200 transition hover:border-slate-500 hover:text-white"
              >
                Explore Service Tiers
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 shadow-2xl backdrop-blur">
              <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-brand-200">
                <Shield className="h-4 w-4 text-brand-500" />
                The Mandate & Mission
              </div>
              <p className="mt-3 text-base font-semibold leading-relaxed text-white">
                {profile?.mission ||
                  'Vyantric converts telemetry into evidence-grade cases, response actions, and board-ready reporting.'}
              </p>

              {profile?.ideal_client && (
                <div className="mt-5 rounded-xl border border-slate-800 bg-slate-950/70 p-4">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                    Ideal Client Profile
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                    {profile.ideal_client}
                  </p>
                </div>
              )}

              {profile?.technology_statement && (
                <p className="mt-4 text-xs leading-relaxed text-slate-400">
                  {profile.technology_statement}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* 4 Operational Pillars */}
        <div className="mt-16 border-t border-slate-800/80 pt-10">
          <div className="mb-6 flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-slate-400">
            <Layers className="h-4 w-4 text-brand-500" />
            Core Operational Pillars
          </div>
          {loading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-28 animate-pulse rounded-xl bg-slate-900" />
              ))}
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {(profile?.pillars ?? []).map((pillar) => (
                <div
                  key={pillar.slug}
                  className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 transition hover:border-slate-700"
                >
                  <h3 className="text-base font-bold text-white">{pillar.name}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">
                    {pillar.description}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
