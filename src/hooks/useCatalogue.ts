import { useQuery } from '@tanstack/react-query';
import { fetchCatalogue, fetchVideos } from '@/lib/api';
import { buildIndex, type CatalogueIndex } from '@/lib/catalogue';
import type { Catalogue } from '@/lib/types';

const HOUR = 60 * 60 * 1000;

export const catalogueQuery = {
  queryKey: ['catalogue', 'v3'] as const,
  queryFn: fetchCatalogue,
  // Live data stays fresh for a day; the fallback is retried sooner in case the API recovers.
  staleTime: (q: { state: { data?: Catalogue } }) =>
    q.state.data?.source === 'free-exercise-db' ? HOUR / 2 : 24 * HOUR,
  gcTime: 7 * 24 * HOUR,
};

/** Stable reference, so TanStack Query memoises the index per catalogue. */
const select = (c: Catalogue): CatalogueIndex => buildIndex(c);

/** The whole exercise catalogue + lookup indexes. One network request per day at most. */
export function useCatalogue() {
  return useQuery({ ...catalogueQuery, select });
}

export function useExercise(id: string | undefined) {
  const q = useCatalogue();
  const exercise = id
    ? (q.data?.byId.get(id) ?? q.data?.byId.get(q.data.aliases?.[id] ?? ''))
    : undefined;
  return { ...q, index: q.data, exercise };
}

export function useVideos(query: string | null | undefined) {
  return useQuery({
    queryKey: ['videos', query?.toLowerCase()],
    queryFn: ({ signal }) => fetchVideos(query!, { signal }),
    enabled: !!query,
    staleTime: 7 * 24 * HOUR,
    gcTime: 14 * 24 * HOUR,
    retry: false,
  });
}
