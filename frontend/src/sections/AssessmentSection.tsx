import { useEffect } from 'react';
import { AlertCircle, CheckCircle2, Clock, Loader2, Send } from 'lucide-react';
import type { ApiError } from '../api/client';
import { SectionHeader } from '../components/SectionHeader';
import { ErrorBanner } from '../components/StateViews';
import { useAssessmentForm } from '../hooks/useAssessmentForm';
import type { AssessmentOptionsData } from '../types/api';
import { formatSlugLabel } from '../utils/formatters';

interface AssessmentSectionProps {
  options: AssessmentOptionsData | null;
  loadingOptions: boolean;
  optionsError: ApiError | null;
  onRetryOptions: () => void;
  preselectedPackage?: string | null;
}

export function AssessmentSection({
  options,
  loadingOptions,
  optionsError,
  onRetryOptions,
  preselectedPackage,
}: AssessmentSectionProps) {
  const {
    values,
    fieldErrors,
    submitting,
    submitError,
    rateLimitMessage,
    submittedRecord,
    setFieldValue,
    preselectPackage,
    resetForm,
    handleSubmit,
  } = useAssessmentForm(options);

  useEffect(() => {
    if (preselectedPackage) {
      preselectPackage(preselectedPackage);
    }
  }, [preselectedPackage, preselectPackage]);

  const industryChoices = options?.fields.industry ?? [
    'manufacturing-industrial',
    'logistics-supply-chain',
    'financial-services',
    'healthcare',
    'smart-cities-public-sector',
    'other',
  ];

  const packageChoices = options?.fields.interested_package ?? [
    'essential',
    'pro',
    'sovereign',
    'not_sure',
  ];

  const deploymentChoices = options?.fields.deployment_model ?? [
    'managed-soc',
    'hybrid-soc',
    'private-dedicated',
    'co-managed-soc',
    'multi-site-command',
  ];

  return (
    <section id="assessment" className="border-t border-slate-800 bg-brand-950 py-20 text-white sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Left Context Column */}
          <div className="lg:col-span-5">
            <SectionHeader
              eyebrow="06 · Cyber Resilience Assessment"
              title="Start With a 2-Week Exposure Assessment"
              subtitle={
                options?.description ||
                'Understand your exposure first — then deploy to your risk profile. Submit your environment profile to schedule a structured consultation.'
              }
              dark
            />

            {options?.scope && options.scope.length > 0 && (
              <div className="mt-8 rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
                <p className="font-mono text-xs font-semibold uppercase tracking-wider text-brand-200">
                  Assessment Scope ({options.duration})
                </p>
                <ol className="mt-4 space-y-3">
                  {options.scope.map((s) => (
                    <li key={s.step} className="flex items-start gap-3 text-sm text-slate-300">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-600/20 font-mono text-xs font-bold text-brand-200">
                        {s.step}
                      </span>
                      <span>{s.name}</span>
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {optionsError && (
              <div className="mt-6">
                <ErrorBanner error={optionsError} onRetry={onRetryOptions} dark />
              </div>
            )}
          </div>

          {/* Right Form Column */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-slate-800 bg-white p-6 text-slate-900 shadow-2xl sm:p-8">
              {submittedRecord ? (
                <div className="py-8 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                    <CheckCircle2 className="h-8 w-8" />
                  </div>
                  <h3 className="mt-5 text-2xl font-extrabold text-slate-900">
                    Assessment Request Submitted
                  </h3>
                  <p className="mt-2 text-sm text-slate-600">{submittedRecord.message}</p>

                  <div className="mx-auto mt-6 max-w-md rounded-2xl border border-slate-200 bg-slate-50 p-5 text-left text-sm">
                    <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                      <span className="text-slate-500">Reference ID</span>
                      <span className="font-mono text-base font-bold text-brand-600">
                        {submittedRecord.record.reference}
                      </span>
                    </div>
                    <dl className="mt-3 space-y-2">
                      <div className="flex justify-between gap-4">
                        <dt className="text-slate-500">Company</dt>
                        <dd className="font-semibold text-slate-900">
                          {submittedRecord.record.company_name}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-4">
                        <dt className="text-slate-500">Endpoints / Sites</dt>
                        <dd className="font-semibold text-slate-900">
                          {submittedRecord.record.endpoint_count.toLocaleString('en-US')} /{' '}
                          {submittedRecord.record.site_count}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-4">
                        <dt className="text-slate-500">Status</dt>
                        <dd className="rounded-full bg-brand-50 px-2.5 py-0.5 font-mono text-xs font-semibold uppercase text-brand-700">
                          {submittedRecord.record.status}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <button
                    type="button"
                    onClick={resetForm}
                    className="mt-8 rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                  >
                    Submit Another Request
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                    <h3 className="text-lg font-extrabold text-slate-900">
                      Consultation & Assessment Request
                    </h3>
                    {loadingOptions && (
                      <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        Syncing options...
                      </span>
                    )}
                  </div>

                  {rateLimitMessage && (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900"
                    >
                      <Clock className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                      <span>{rateLimitMessage}</span>
                    </div>
                  )}

                  {submitError && (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"
                    >
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                      <span>{submitError}</span>
                    </div>
                  )}

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="full_name" className="block text-xs font-semibold text-slate-700">
                        Full Name <span className="text-rose-600">*</span>
                      </label>
                      <input
                        id="full_name"
                        type="text"
                        value={values.full_name}
                        onChange={(e) => setFieldValue('full_name', e.target.value)}
                        placeholder="Budi Santoso"
                        className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20"
                      />
                      {fieldErrors.full_name && (
                        <p className="mt-1 text-xs text-rose-600">{fieldErrors.full_name}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="email" className="block text-xs font-semibold text-slate-700">
                        Work Email <span className="text-rose-600">*</span>
                      </label>
                      <input
                        id="email"
                        type="email"
                        value={values.email}
                        onChange={(e) => setFieldValue('email', e.target.value)}
                        placeholder="budi@company.co.id"
                        className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20"
                      />
                      {fieldErrors.email && (
                        <p className="mt-1 text-xs text-rose-600">{fieldErrors.email}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="phone" className="block text-xs font-semibold text-slate-700">
                        Phone Number
                      </label>
                      <input
                        id="phone"
                        type="tel"
                        value={values.phone}
                        onChange={(e) => setFieldValue('phone', e.target.value)}
                        placeholder="+62 812 1111 2222"
                        className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20"
                      />
                      {fieldErrors.phone && (
                        <p className="mt-1 text-xs text-rose-600">{fieldErrors.phone}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="job_title" className="block text-xs font-semibold text-slate-700">
                        Job Title
                      </label>
                      <input
                        id="job_title"
                        type="text"
                        value={values.job_title}
                        onChange={(e) => setFieldValue('job_title', e.target.value)}
                        placeholder="Head of IT / CISO"
                        className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20"
                      />
                      {fieldErrors.job_title && (
                        <p className="mt-1 text-xs text-rose-600">{fieldErrors.job_title}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="company_name" className="block text-xs font-semibold text-slate-700">
                        Company Name <span className="text-rose-600">*</span>
                      </label>
                      <input
                        id="company_name"
                        type="text"
                        value={values.company_name}
                        onChange={(e) => setFieldValue('company_name', e.target.value)}
                        placeholder="PT Nusantara Sejahtera"
                        className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20"
                      />
                      {fieldErrors.company_name && (
                        <p className="mt-1 text-xs text-rose-600">{fieldErrors.company_name}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="industry" className="block text-xs font-semibold text-slate-700">
                        Industry <span className="text-rose-600">*</span>
                      </label>
                      <select
                        id="industry"
                        value={values.industry}
                        onChange={(e) => setFieldValue('industry', e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20"
                      >
                        <option value="">Select industry...</option>
                        {industryChoices.map((ind) => (
                          <option key={ind} value={ind}>
                            {formatSlugLabel(ind)}
                          </option>
                        ))}
                      </select>
                      {fieldErrors.industry && (
                        <p className="mt-1 text-xs text-rose-600">{fieldErrors.industry}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="endpoint_count" className="block text-xs font-semibold text-slate-700">
                        Estimated Endpoints <span className="text-rose-600">*</span>
                      </label>
                      <input
                        id="endpoint_count"
                        type="number"
                        min={options?.fields.endpoint_count.min ?? 1}
                        max={options?.fields.endpoint_count.max ?? 1000000}
                        value={values.endpoint_count}
                        onChange={(e) => setFieldValue('endpoint_count', e.target.value)}
                        placeholder="320"
                        className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20"
                      />
                      {fieldErrors.endpoint_count && (
                        <p className="mt-1 text-xs text-rose-600">{fieldErrors.endpoint_count}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="site_count" className="block text-xs font-semibold text-slate-700">
                        Number of Monitored Sites
                      </label>
                      <input
                        id="site_count"
                        type="number"
                        min={options?.fields.site_count.min ?? 1}
                        max={options?.fields.site_count.max ?? 1000}
                        value={values.site_count}
                        onChange={(e) => setFieldValue('site_count', e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20"
                      />
                      {fieldErrors.site_count && (
                        <p className="mt-1 text-xs text-rose-600">{fieldErrors.site_count}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="interested_package" className="block text-xs font-semibold text-slate-700">
                        Interested Package
                      </label>
                      <select
                        id="interested_package"
                        value={values.interested_package}
                        onChange={(e) => setFieldValue('interested_package', e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20"
                      >
                        {packageChoices.map((pkg) => (
                          <option key={pkg} value={pkg}>
                            {formatSlugLabel(pkg)}
                          </option>
                        ))}
                      </select>
                      {fieldErrors.interested_package && (
                        <p className="mt-1 text-xs text-rose-600">
                          {fieldErrors.interested_package}
                        </p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="deployment_model" className="block text-xs font-semibold text-slate-700">
                        Preferred Deployment Model
                      </label>
                      <select
                        id="deployment_model"
                        value={values.deployment_model}
                        onChange={(e) => setFieldValue('deployment_model', e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20"
                      >
                        <option value="">No preference / Discuss during call</option>
                        {deploymentChoices.map((model) => (
                          <option key={model} value={model}>
                            {formatSlugLabel(model)}
                          </option>
                        ))}
                      </select>
                      {fieldErrors.deployment_model && (
                        <p className="mt-1 text-xs text-rose-600">{fieldErrors.deployment_model}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="message" className="block text-xs font-semibold text-slate-700">
                      Scope & Security Objectives <span className="text-rose-600">*</span>
                    </label>
                    <textarea
                      id="message"
                      rows={4}
                      value={values.message}
                      onChange={(e) => setFieldValue('message', e.target.value)}
                      placeholder="Describe your current security stack, compliance goals (ISO 27001, OJK, PDP), or timeline..."
                      className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20"
                    />
                    <div className="mt-1 flex justify-between text-xs text-slate-500">
                      <span>{fieldErrors.message ? <span className="text-rose-600">{fieldErrors.message}</span> : 'Minimum 10 characters'}</span>
                      <span className="font-mono">{values.message.trim().length}/2000</span>
                    </div>
                  </div>

                  <div>
                    <label className="flex items-start gap-2.5 text-xs text-slate-600">
                      <input
                        type="checkbox"
                        checked={values.privacy_consent}
                        onChange={(e) => setFieldValue('privacy_consent', e.target.checked)}
                        className="mt-0.5 h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-600"
                      />
                      <span>
                        I consent to Vyantric processing my personal data to respond to this Cyber
                        Resilience Assessment request in accordance with applicable data protection
                        laws. <span className="text-rose-600">*</span>
                      </span>
                    </label>
                    {fieldErrors.privacy_consent && (
                      <p className="mt-1 text-xs text-rose-600">{fieldErrors.privacy_consent}</p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-500 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Submitting Assessment Request...
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" />
                        Submit Assessment Request
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
