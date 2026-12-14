import { useCallback, useEffect, useState } from 'react';
import type { ApiResult } from '../api/client';
import { ApiError } from '../api/client';

export interface UseApiQueryState<T, M = { note?: string | null }> {
  data: T | null;
  meta: M | undefined;
  loading: boolean;
  error: ApiError | null;
  retry: () => void;
}

export function useApiQuery<T, M = { note?: string | null }>(
  fetcher: (signal?: AbortSignal) => Promise<ApiResult<T, M>>,
): UseApiQueryState<T, M> {
  const [data, setData] = useState<T | null>(null);
  const [meta, setMeta] = useState<M | undefined>(undefined);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<ApiError | null>(null);
  const [trigger, setTrigger] = useState<number>(0);

  const retry = useCallback(() => {
    setTrigger((prev) => prev + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    setLoading(true);
    setError(null);

    fetcher(controller.signal)
      .then((res) => {
        if (!active) return;
        setData(res.data);
        setMeta(res.meta);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (!active || controller.signal.aborted) return;
        if (err instanceof ApiError) {
          setError(err);
        } else {
          setError(new ApiError(0, 'Unexpected error occurred while loading data.'));
        }
        setLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [fetcher, trigger]);

  return { data, meta, loading, error, retry };
}
