import { normalizeExerciseDb, normalizeFreeDb } from './normalize';
import type { Catalogue, Video } from './types';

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

async function fetchFreeCatalogue(signal: AbortSignal, reason: string): Promise<Catalogue> {
  const res = await fetch(FREE_DB_JSON, { signal });
  if (!res.ok) throw new ApiError(res.status, 'fallback-unavailable');
  const exercises = normalizeFreeDb(await res.json(), FREE_DB_MEDIA);
  return { source: 'free-exercise-db', fetchedAt: Date.now(), exercises, fallbackReason: reason };
}

/**
 * The whole catalogue in one request (served & CDN-cached by our Netlify Function).
 * Falls back to the public-domain free-exercise-db if RapidAPI is unavailable,
 * e.g. no key configured or the monthly quota is used up.
 */
export async function fetchCatalogue({ signal }: { signal: AbortSignal }): Promise<Catalogue> {
  if (FORCE_FREE) return fetchFreeCatalogue(signal, 'forced');

  let reason = 'network';
  try {
    const res = await fetch('/api/exercises', { signal, headers: { accept: 'application/json' } });
    if (res.ok) {
      const exercises = normalizeExerciseDb(await res.json());
      if (exercises.length > 0) return { source: 'exercisedb', fetchedAt: Date.now(), exercises };
      reason = 'empty';
    } else {
      reason = await readReason(res);
    }
  } catch (err) {
    if (signal.aborted) throw err;
  }
  if (import.meta.env.DEV)
    console.info(`[RED BEAT] ExerciseDB unavailable (${reason}); using free dataset.`);
  return fetchFreeCatalogue(signal, reason);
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
