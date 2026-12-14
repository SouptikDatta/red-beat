/**
 * Server-only RapidAPI access, shared by the Netlify Functions (production)
 * and the Vite dev/preview middleware (local). The API key never reaches the browser.
 */

export interface ApiResult {
  status: number;
  body: unknown;
  /** Shared CDN cache lifetime for successful responses (seconds). */
  cacheSeconds?: number;
}

export interface VideoResult {
  id: string;
  title: string;
  channel: string;
  thumbnail: string;
  views?: string;
  length?: string;
  published?: string;
}

const EXERCISEDB_HOST = 'exercisedb.p.rapidapi.com';
const YOUTUBE_HOST = 'youtube-search-and-download.p.rapidapi.com';

const DAY = 60 * 60 * 24;
export const EXERCISES_TTL = DAY;
export const VIDEOS_TTL = DAY * 7;

/** Letters (any language), digits, spaces and a few safe punctuation marks. */
const SAFE_QUERY = /^[\p{L}\p{N} ,.'()&+/-]{2,80}$/u;

async function rapidFetch(host: string, path: string, key: string): Promise<Response> {
  return fetch(`https://${host}${path}`, {
    headers: { 'x-rapidapi-host': host, 'x-rapidapi-key': key },
    signal: AbortSignal.timeout(15_000),
  });
}

function upstreamError(res: Response): ApiResult {
  // 429 = monthly quota / rate limit hit; 401/403 = bad or unsubscribed key.
  const reason =
    res.status === 429 ? 'quota' : res.status === 401 || res.status === 403 ? 'auth' : 'upstream';
  return { status: res.status === 429 ? 429 : 502, body: { error: reason } };
}

export async function handleExercises(key: string | undefined): Promise<ApiResult> {
  if (!key) return { status: 503, body: { error: 'no-key' } };
  try {
    // One request returns the full catalogue (~1.3k exercises); everything else is derived client-side.
    const res = await rapidFetch(EXERCISEDB_HOST, '/exercises?limit=0', key);
    if (!res.ok) return upstreamError(res);
    const data: unknown = await res.json();
    if (!Array.isArray(data) || data.length === 0) {
      return { status: 502, body: { error: 'empty' } };
    }
    return { status: 200, body: data, cacheSeconds: EXERCISES_TTL };
  } catch {
    return { status: 504, body: { error: 'timeout' } };
  }
}

interface RawThumb {
  url?: string;
  width?: number;
}
interface RawVideo {
  videoId?: string;
  title?: string;
  channelName?: string;
  thumbnails?: RawThumb[];
  viewCountText?: string;
  lengthText?: string;
  publishedTimeText?: string;
}

export function slimVideos(payload: unknown): VideoResult[] {
  const contents = (payload as { contents?: { video?: RawVideo }[] })?.contents ?? [];
  const out: VideoResult[] = [];
  for (const item of contents) {
    const v = item?.video;
    if (!v?.videoId || !v.title) continue;
    const best = [...(v.thumbnails ?? [])].sort((a, b) => (b.width ?? 0) - (a.width ?? 0))[0];
    out.push({
      id: v.videoId,
      title: v.title,
      channel: v.channelName ?? 'YouTube',
      thumbnail: best?.url ?? `https://i.ytimg.com/vi/${v.videoId}/mqdefault.jpg`,
      views: v.viewCountText,
      length: v.lengthText,
      published: v.publishedTimeText,
    });
  }
  return out.slice(0, 12);
}

export function sanitizeQuery(q: string | null): string | null {
  const query = (q ?? '').replace(/\s+/g, ' ').trim();
  return SAFE_QUERY.test(query) ? query : null;
}

export async function handleVideos(q: string | null, key: string | undefined): Promise<ApiResult> {
  const query = sanitizeQuery(q);
  if (!query) return { status: 400, body: { error: 'bad-query' } };
  if (!key) return { status: 503, body: { error: 'no-key' } };
  try {
    const res = await rapidFetch(
      YOUTUBE_HOST,
      `/search?query=${encodeURIComponent(query)}&type=v&sort=r`,
      key,
    );
    if (!res.ok) return upstreamError(res);
    const videos = slimVideos(await res.json());
    return { status: 200, body: videos, cacheSeconds: VIDEOS_TTL };
  } catch {
    return { status: 504, body: { error: 'timeout' } };
  }
}

export function toResponseHeaders(result: ApiResult): Record<string, string> {
  const headers: Record<string, string> = { 'content-type': 'application/json; charset=utf-8' };
  if (result.status === 200 && result.cacheSeconds) {
    headers['cache-control'] = 'public, max-age=3600';
    // Netlify's edge caches one copy for every visitor ("durable" = shared across regions).
    headers['netlify-cdn-cache-control'] =
      `public, durable, s-maxage=${result.cacheSeconds}, stale-while-revalidate=${DAY * 7}`;
  } else {
    headers['cache-control'] = 'no-store';
  }
  return headers;
}
