import { useState } from 'react';
import { Check, Info, Package, PlusCircle, Server, ShieldCheck } from 'lucide-react';
import type { ApiError } from '../api/client';
import { SectionHeader } from '../components/SectionHeader';
import { ErrorBanner, SectionSkeleton } from '../components/StateViews';
import type {
  AddOnItem,
  CommercialTermsData,
  DeploymentModelItem,
  ServiceItem,
  ServicePackage,
} from '../types/api';
import { formatPackageLimit, formatRetentionDays } from '../utils/formatters';

interface OfferingsSectionProps {
  services: ServiceItem[];
  deploymentModels: DeploymentModelItem[];
  packages: ServicePackage[];
  packagesNote?: string | null;
  addOns: AddOnItem[];
  addOnsNote?: string | null;
  commercialTerms: CommercialTermsData | null;
  loading: boolean;
  error: ApiError | null;
  onRetry: () => void;
  onSelectPackage: (slug: string) => void;
}

export function OfferingsSection({
  services,
  deploymentModels,
  packages,
  packagesNote,
  addOns,
  addOnsNote,
  commercialTerms,
  loading,
  error,
  onRetry,
  onSelectPackage,
}: OfferingsSectionProps) {
  const [showAllInherited, setShowAllInherited] = useState(true);

  return (
    <section id="offerings" className="border-t border-slate-200 bg-slate-50 py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="02 · Services, Packages & Commercials"
          title="End-to-End Security Services & Transparent Tiers"
          subtitle="Choose the deployment model and service tier that matches your infrastructure, compliance obligations, and internal team capacity."
        />

        {error && (
          <div className="mt-8">
            <ErrorBanner error={error} onRetry={onRetry} />
          </div>
        )}

        {loading && packages.length === 0 ? (
          <div className="mt-12">
            <SectionSkeleton rows={3} />
          </div>
        ) : (
          <div className="mt-14 space-y-20">
            {/* Core Services */}
            {services.length > 0 && (
              <div>
                <h3 className="text-xl font-bold text-slate-900">Core Services</h3>
                <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {services.map((svc) => (
                    <div
                      key={svc.slug}
                      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                    >
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                        <ShieldCheck className="h-5 w-5" />
                      </div>
                      <h4 className="mt-4 text-base font-bold text-slate-900">{svc.name}</h4>
                      <p className="mt-2 text-sm leading-relaxed text-slate-600">{svc.summary}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Deployment / Consumption Models */}
            {deploymentModels.length > 0 && (
              <div>
                <div className="flex items-center gap-2">
                  <Server className="h-5 w-5 text-brand-600" />
                  <h3 className="text-xl font-bold text-slate-900">Consumption & Deployment Models</h3>
                </div>
                <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                  {deploymentModels.map((model) => (
                    <div
                      key={model.slug}
                      className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                    >
                      <div>
                        <h4 className="text-base font-bold text-slate-900">{model.name}</h4>
                        <p className="mt-2 text-sm leading-relaxed text-slate-600">
                          {model.description}
                        </p>
                      </div>
                      <p className="mt-4 border-t border-slate-100 pt-3 font-mono text-[11px] text-slate-500">
                        Operated by: {model.operated_by}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 3 Tier Packages */}
            {packages.length > 0 && (
              <div>
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div>
                    <div className="flex items-center gap-2">
                      <Package className="h-5 w-5 text-brand-600" />
                      <h3 className="text-2xl font-extrabold text-slate-900">Service Packages</h3>
                    </div>
                    {packagesNote && (
                      <p className="mt-1 text-sm text-slate-600">{packagesNote}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowAllInherited((v) => !v)}
                    className="self-start rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
                  >
                    {showAllInherited ? 'Showing Full Inherited Features' : 'Showing Tier-Specific Additions Only'}
                  </button>
                </div>

                <div className="mt-8 grid gap-6 lg:grid-cols-3">
                  {packages.map((pkg) => {
                    const isFeatured = pkg.slug === 'pro';
                    const featureList = showAllInherited ? pkg.all_features : pkg.features;
                    return (
                      <div
                        key={pkg.slug}
                        className={`flex flex-col justify-between rounded-3xl border p-7 transition ${
                          isFeatured
                            ? 'border-brand-600 bg-brand-950 text-white shadow-xl'
                            : 'border-slate-200 bg-white text-slate-900 shadow-sm'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`font-mono text-xs font-semibold uppercase tracking-wider ${
                                isFeatured ? 'text-brand-200' : 'text-brand-600'
                              }`}
                            >
                              {pkg.slug}
                            </span>
                            {pkg.includes_tier && (
                              <span
                                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                                  isFeatured
                                    ? 'bg-brand-600/30 text-brand-100'
                                    : 'bg-slate-100 text-slate-700'
                                }`}
                              >
                                Includes {pkg.includes_tier.toUpperCase()}
                              </span>
                            )}
                          </div>

                          <h4 className="mt-3 text-2xl font-extrabold">{pkg.name}</h4>
                          <p
                            className={`mt-2 text-sm leading-relaxed ${
                              isFeatured ? 'text-slate-300' : 'text-slate-600'
                            }`}
                          >
                            {pkg.target_audience}
                          </p>

                          {/* Quantitative Limits */}
                          <dl
                            className={`mt-6 grid grid-cols-3 gap-2 rounded-xl border p-3 text-center ${
                              isFeatured
                                ? 'border-slate-800 bg-slate-900/80'
                                : 'border-slate-200 bg-slate-50'
                            }`}
                          >
                            <div>
                              <dt className="font-mono text-[10px] uppercase text-slate-400">
                                Endpoints
                              </dt>
                              <dd className="mt-1 text-xs font-bold">
                                {formatPackageLimit(pkg.limits.endpoints, '', '500+ (No cap)')}
                              </dd>
                            </div>
                            <div>
                              <dt className="font-mono text-[10px] uppercase text-slate-400">
                                Log Sources
                              </dt>
                              <dd className="mt-1 text-xs font-bold">
                                {formatPackageLimit(pkg.limits.log_sources, '', 'Per scope')}
                              </dd>
                            </div>
                            <div>
                              <dt className="font-mono text-[10px] uppercase text-slate-400">
                                PCAP Ret.
                              </dt>
                              <dd className="mt-1 text-xs font-bold">
                                {formatRetentionDays(pkg.limits.packet_capture_retention_days)}
                              </dd>
                            </div>
                          </dl>

                          {pkg.limits.note && (
                            <p
                              className={`mt-3 text-xs ${
                                isFeatured ? 'text-slate-400' : 'text-slate-500'
                              }`}
                            >
                              {pkg.limits.note}
                            </p>
                          )}

                          <ul className="mt-6 space-y-2.5 text-sm">
                            {featureList.map((feat) => (
                              <li key={feat} className="flex items-start gap-2.5">
                                <Check
                                  className={`mt-0.5 h-4 w-4 shrink-0 ${
                                    isFeatured ? 'text-emerald-400' : 'text-brand-600'
                                  }`}
                                />
                                <span className={isFeatured ? 'text-slate-200' : 'text-slate-700'}>
                                  {feat}
                                </span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="mt-8 pt-4">
                          <button
                            type="button"
                            onClick={() => onSelectPackage(pkg.slug)}
                            className={`w-full rounded-xl px-4 py-3 text-sm font-semibold transition ${
                              isFeatured
                                ? 'bg-brand-600 text-white hover:bg-brand-500'
                                : 'bg-slate-900 text-white hover:bg-slate-800'
                            }`}
                          >
                            Request {pkg.name}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Add-Ons */}
            {addOns.length > 0 && (
              <div>
                <div className="flex items-center gap-2">
                  <PlusCircle className="h-5 w-5 text-brand-600" />
                  <h3 className="text-xl font-bold text-slate-900">Available Add-Ons</h3>
                </div>
                {addOnsNote && <p className="mt-1 text-sm text-slate-600">{addOnsNote}</p>}
                <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {addOns.map((addon) => (
                    <div
                      key={addon.slug}
                      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <h4 className="font-bold text-slate-900">{addon.name}</h4>
                        {addon.surcharge_percent !== null && (
                          <span className="rounded-md bg-amber-100 px-2 py-0.5 font-mono text-xs font-bold text-amber-800">
                            +{addon.surcharge_percent}%
                          </span>
                        )}
                      </div>
                      <p className="mt-2 font-mono text-xs font-semibold text-brand-600">
                        {addon.billing_basis}
                      </p>
                      <p className="mt-2 text-sm text-slate-600">{addon.applies_when}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Commercial Terms */}
            {commercialTerms && (
              <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
                <h3 className="text-xl font-bold text-slate-900">Commercial Scope & Boundaries</h3>
                <div className="mt-6 grid gap-8 lg:grid-cols-3">
                  <div>
                    <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-emerald-700">
                      Included in Tier Price
                    </h4>
                    <ul className="mt-3 space-y-2 text-sm text-slate-700">
                      {commercialTerms.included_in_tier_price.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-amber-700">
                      Billed Separately
                    </h4>
                    <ul className="mt-3 space-y-2 text-sm text-slate-700">
                      {commercialTerms.billed_separately.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-rose-700">
                      Not Included
                    </h4>
                    <ul className="mt-3 space-y-2 text-sm text-slate-700">
                      {commercialTerms.not_included.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {commercialTerms.site_definition && (
                  <div className="mt-8 flex items-start gap-3 rounded-xl border border-brand-200 bg-brand-50/70 p-4 text-sm text-slate-700">
                    <Info className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" />
                    <p>{commercialTerms.site_definition}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
