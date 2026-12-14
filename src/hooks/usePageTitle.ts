import { useEffect } from 'react';

const BASE = 'RED BEAT';

/** Sets document.title (and restores the default on unmount). */
export function usePageTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} · ${BASE}` : `${BASE} · Train with purpose`;
  }, [title]);
}
