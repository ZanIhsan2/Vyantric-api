import { ArrowRight, CheckCircle2, Layers, Shield, Sparkles } from 'lucide-react';
import type { ApiError } from '../api/client';
import { ErrorBanner } from '../components/StateViews';
import type { CompanyProfileData } from '../types/api';

interface HeroSectionProps {
  profile: CompanyProfileData | null;
  loading: boolean;
  error: ApiError | null;
  onRetry: () => void;
}

const DEFAULT_BADGES = [
  '24/7 SOC & MDR',
  'Vendor-Agnostic',
  'Evidence-Ready',
  'ASEAN-Based Operations',
];

export function HeroSection({ profile, loading, error, onRetry }: HeroSectionProps) {
  const badges = profile?.badges?.length ? profile.badges : DEFAULT_BADGES;
  const pillars = profile?.pillars ?? [];

  return (
    <section
      id="top"
      className="relative overflow-hidden border-b border-slate-800/80 bg-brand-950 text-white"
    >
      {/* Subtle cyber grid + radial depth */}
      <div
        className="pointer-events-none absolute inset-0 opacity-35"
        style={{
          backgroundImage:
            'radial-gradient(circle at 15% 15%, rgba(37, 99, 235, 0.32), transparent 42%), radial-gradient(circle at 85% 20%, rgba(14, 165, 233, 0.16), transparent 38%), linear-gradient(to right, rgba(148, 163, 184, 0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(148, 163, 184, 0.06) 1px, transparent 1px)',
          backgroundSize: '100% 100%, 100% 100%, 48px 48px, 48px 48px',
        }}
      />

      <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 sm:pb-24 sm:pt-16 lg:px-8">
        {error && (
          <div className="mb-8">
            <ErrorBanner error={error} onRetry={onRetry} dark />
          </div>
        )}

        <div className="grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
          {/* Left Column: Positioning & CTA */}
          <div className="lg:col-span-7">
            <div className="flex flex-wrap gap-2">
              {badges.map((badge) => (
                <span
                  key={badge}
                  className="inline-flex items-center gap-1.5 rounded-full border border-brand-400/25 bg-brand-500/10 px-3 py-1 font-mono text-[11px] font-medium tracking-wide text-brand-200"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-brand-400" />
                  {badge}
                </span>
              ))}
            </div>

            <p className="mt-6 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-brand-300">
              {profile?.positioning || 'Security is no longer a perimeter. It is continuous trust.'}
            </p>

            <h1 className="mt-3 text-4xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-[3.5rem]">
              {profile?.tagline || 'Continuous Cybersecurity Operations, Run for You.'}
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
              {profile?.about ||
                'Vyantric is a cybersecurity operations company. We own the client relationship, the SLA, the SOC operation, and the service outcome — end to end.'}
            </p>

            <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
              <a
                href="#assessment"
                className="group inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-brand-600/25 ring-1 ring-inset ring-white/15 transition hover:bg-brand-500"
              >
                Schedule 2-Week Assessment
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </a>
              <a
                href="#offerings"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700/90 bg-slate-900/75 px-6 py-3.5 text-sm font-semibold text-slate-200 backdrop-blur-sm transition hover:border-slate-500 hover:bg-slate-800/80 hover:text-white"
              >
                Explore Service Tiers
              </a>
            </div>

            {/* Compact operational highlights */}
            <dl className="mt-9 grid grid-cols-3 gap-4 border-t border-slate-800/80 pt-6 sm:max-w-xl">
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                  SOC Uptime
                </dt>
                <dd className="mt-1 text-lg font-bold text-white sm:text-xl">99.90%</dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                  High Severity
                </dt>
                <dd className="mt-1 text-lg font-bold text-white sm:text-xl">&lt; 1 hr SLA</dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                  Onboarding
                </dt>
                <dd className="mt-1 text-lg font-bold text-white sm:text-xl">90 Days</dd>
              </div>
            </dl>
          </div>

          {/* Right Column: Mandate & Fit Brief */}
          <div className="lg:col-span-5">
            <div className="relative rounded-2xl border border-slate-800 bg-gradient-to-b from-slate-900/90 to-slate-950/90 p-6 shadow-2xl backdrop-blur sm:p-7">
              <div className="flex items-center justify-between border-b border-slate-800/90 pb-4">
                <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-brand-300">
                  <Shield className="h-4 w-4 text-brand-400" />
                  The Mandate &amp; Mission
                </div>
              </div>

              <p className="mt-4 text-base font-semibold leading-relaxed text-white sm:text-[17px]">
                {profile?.mission ||
                  'Vyantric converts telemetry into evidence-grade cases, response actions, and board-ready reporting.'}
              </p>

              {profile?.ideal_client && (
                <div className="mt-5 rounded-xl border border-slate-800/90 bg-slate-950/80 p-4">
                  <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-slate-400">
                    Ideal Client Profile
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                    {profile.ideal_client}
                  </p>
                </div>
              )}

              {profile?.technology_statement && (
                <p className="mt-4 border-t border-slate-800/70 pt-4 text-xs leading-relaxed text-slate-400">
                  {profile.technology_statement}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* 4 Operational Pillars */}
        <div className="mt-14 border-t border-slate-800/80 pt-10">
          <div className="mb-6 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-slate-400">
              <Layers className="h-4 w-4 text-brand-400" />
              Core Operational Pillars
            </div>
            <span className="hidden font-mono text-[11px] text-slate-500 sm:inline">
              End-to-End Managed Operations
            </span>
          </div>

          {loading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="h-32 animate-pulse rounded-xl border border-slate-800/70 bg-slate-900/60"
                />
              ))}
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {pillars.map((pillar, idx) => (
                <div
                  key={pillar.slug}
                  className="group rounded-xl border border-slate-800/90 bg-slate-900/55 p-5 transition duration-200 hover:-translate-y-0.5 hover:border-brand-500/40 hover:bg-slate-900/85"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold text-brand-400">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="h-1.5 w-1.5 rounded-full bg-slate-700 transition group-hover:bg-brand-400" />
                  </div>
                  <h3 className="mt-3 text-base font-bold text-white">{pillar.name}</h3>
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