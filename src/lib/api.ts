import photoMatches from '@/data/photo-matches.json';
import { mergeCatalogues, normalizeExerciseDb, normalizeFreeDb } from './normalize';
import { hasPhotos, type Catalogue, type Exercise, type Video } from './types';

const FREE_DB_ROOT = 'https://cdn.jsdelivr.net/gh/yuhonas/free-exercise-db@main';
export const FREE_DB_JSON = `${FREE_DB_ROOT}/dist/exercises.json`;
export const FREE_DB_MEDIA = `${FREE_DB_ROOT}/exercises/`;

/** Set VITE_DATA_SOURCE=free to demo the public-domain dataset without touching RapidAPI. */
const FORCE_FREE = import.meta.env.VITE_DATA_SOURCE === 'free';

export class ApiError extends Error {
  readonly status: number;
  readonly reason: string;
  constructor(status: number, reason: string) {
    super(`API error ${status}: ${reason}`);
    this.status = status;
    this.reason = reason;
  }
}

async function readReason(res: Response): Promise<string> {
  try {
    const body = (await res.json()) as { error?: string };
    return body.error ?? `http-${res.status}`;
  } catch {
    return `http-${res.status}`;
  }
}

/** The public-domain dataset (jsDelivr). Resolves to null instead of throwing. */
async function fetchFreeExercises(signal: AbortSignal): Promise<Exercise[] | null> {
  try {
    const res = await fetch(FREE_DB_JSON, { signal });
    if (!res.ok) return null;
    const exercises = normalizeFreeDb(await res.json(), FREE_DB_MEDIA);
    return exercises.length > 0 ? exercises : null;
  } catch {
    return null;
  }
}

async function fetchExerciseDb(signal: AbortSignal): Promise<Exercise[] | string> {
  try {
    const res = await fetch('/api/exercises', { signal, headers: { accept: 'application/json' } });
    if (!res.ok) return readReason(res);
    const exercises = normalizeExerciseDb(await res.json());
    return exercises.length > 0 ? exercises : 'empty';
  } catch (err) {
    if (signal.aborted) throw err;
    return 'network';
  }
}

/**
 * The whole catalogue: ExerciseDB in one request (served & CDN-cached by our Netlify Function)
 * merged with the public-domain free-exercise-db, whose unwatermarked photos are shown first.
 * If RapidAPI is unavailable (no key, quota used up…) the free dataset is used on its own.
 */
export async function fetchCatalogue({ signal }: { signal: AbortSignal }): Promise<Catalogue> {
  const freePromise = fetchFreeExercises(signal);
  const rapid = FORCE_FREE ? 'forced' : await fetchExerciseDb(signal);
  const free = await freePromise;

  if (typeof rapid !== 'string') {
    const { exercises, aliases } = free
      ? mergeCatalogues(rapid, free, photoMatches as Record<string, string>)
      : { exercises: rapid, aliases: {} };
    return {
      source: 'exercisedb',
      fetchedAt: Date.now(),
      exercises,
      aliases,
      photoCount: exercises.filter(hasPhotos).length,
    };
  }

  if (import.meta.env.DEV)
    console.info(`[RED BEAT] ExerciseDB unavailable (${rapid}); using free dataset.`);
  if (!free) throw new ApiError(503, 'fallback-unavailable');
  return {
    source: 'free-exercise-db',
    fetchedAt: Date.now(),
    exercises: free,
    fallbackReason: rapid,
    photoCount: free.length,
  };
}

export async function fetchVideos(
  query: string,
  { signal }: { signal: AbortSignal },
): Promise<Video[]> {
  const res = await fetch(`/api/videos?q=${encodeURIComponent(query)}`, { signal });
  if (!res.ok) throw new ApiError(res.status, await readReason(res));
  const data = (await res.json()) as Video[];
  return Array.isArray(data) ? data : [];
}

export const youtubeSearchUrl = (query: string) =>
  `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
