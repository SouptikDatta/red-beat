import { useCallback } from 'react';
import { useSearchParams } from 'react-router';

export type UrlPatch = Record<string, string | number | null | undefined>;

/**
 * Search params as shareable UI state.
 *
 * `patch` starts from the live URL rather than the last rendered params: React Router's
 * functional setSearchParams isn't queued, so quick successive clicks could drop changes.
 * Updates replace the history entry and keep the scroll position.
 */
export function useUrlState() {
  const [params, setParams] = useSearchParams();

  const patch = useCallback(
    (changes: UrlPatch, { reset = false }: { reset?: boolean } = {}) => {
      const next = new URLSearchParams(reset ? '' : window.location.search);
      for (const [k, v] of Object.entries(changes)) {
        if (v === null || v === undefined || v === '') next.delete(k);
        else next.set(k, String(v));
      }
      setParams(next, { replace: true, preventScrollReset: true });
    },
    [setParams],
  );

  return [params, patch] as const;
}
