import { AlertCircle, RefreshCw, ShieldOff } from 'lucide-react';
import type { ApiError } from '../api/client';

export function SectionSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true" aria-label="Loading content">
      {Array.from({ length: rows }).map((_, idx) => (
        <div
          key={idx}
          className="animate-pulse rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <div className="h-4 w-24 rounded bg-slate-200" />
          <div className="mt-4 h-6 w-3/4 rounded bg-slate-200" />
          <div className="mt-3 space-y-2">
            <div className="h-3 w-full rounded bg-slate-100" />
            <div className="h-3 w-5/6 rounded bg-slate-100" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ErrorBanner({
  error,
  onRetry,
  dark = false,
}: {
  error: ApiError;
  onRetry?: () => void;
  dark?: boolean;
}) {
  return (
    <div
      role="alert"
      className={`flex flex-col items-start justify-between gap-4 rounded-2xl border p-6 sm:flex-row sm:items-center ${
        dark
          ? 'border-rose-500/30 bg-rose-950/40 text-rose-100'
          : 'border-rose-200 bg-rose-50 text-rose-900'
      }`}
    >
      <div className="flex items-start gap-3">
        <AlertCircle className={`mt-0.5 h-5 w-5 shrink-0 ${dark ? 'text-rose-400' : 'text-rose-600'}`} />
        <div>
          <p className="font-semibold">
            {error.isNetworkError ? 'Backend Connection Unavailable' : `API Error (${error.status})`}
          </p>
          <p className={`mt-1 text-sm ${dark ? 'text-rose-200/80' : 'text-rose-700'}`}>
            {error.message}
          </p>
        </div>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
            dark
              ? 'bg-rose-500/20 text-rose-100 hover:bg-rose-500/30'
              : 'bg-white text-rose-700 ring-1 ring-rose-300 hover:bg-rose-100'
          }`}
        >
          <RefreshCw className="h-4 w-4" />
          Retry
        </button>
      )}
    </div>
  );
}

export function EmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 px-6 py-12 text-center">
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-slate-200/70 text-slate-500">
        <ShieldOff className="h-5 w-5" />
      </div>
      <h3 className="text-base font-semibold text-slate-900">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-slate-600">{description}</p>
    </div>
  );
}
