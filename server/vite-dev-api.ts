import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { Connect, Plugin } from 'vite';
import {
  type ApiResult,
  EXERCISES_TTL,
  VIDEOS_TTL,
  handleExercises,
  handleVideos,
  toResponseHeaders,
} from './rapidapi.ts';

interface CacheEntry {
  savedAt: number;
  result: ApiResult;
}

/**
 * Mirrors the Netlify Functions on `/api/*` during `vite dev` and `vite preview`.
 * Successful responses are cached on disk so local work doesn't burn the
 * free RapidAPI quota (600 requests / month).
 */
export function devApi({ rapidApiKey }: { rapidApiKey?: string }): Plugin {
  const cacheDir = path.resolve('node_modules/.cache/redbeat-api');

  async function cached(key: string, ttl: number, load: () => Promise<ApiResult>) {
    const file = path.join(cacheDir, `${createHash('sha1').update(key).digest('hex')}.json`);
    try {
      const entry = JSON.parse(await readFile(file, 'utf8')) as CacheEntry;
      if (Date.now() - entry.savedAt < ttl * 1000) return entry.result;
    } catch {
      /* cache miss */
    }
    const result = await load();
    if (result.status === 200) {
      await mkdir(cacheDir, { recursive: true });
      await writeFile(file, JSON.stringify({ savedAt: Date.now(), result } satisfies CacheEntry));
    }
    return result;
  }

  const middleware: Connect.NextHandleFunction = (req, res, next) => {
    if (!req.url?.startsWith('/api/')) return next();
    const url = new URL(req.url, 'http://localhost');
    // Without a key we answer like production would (503 → client falls back to the free dataset).
    const key = rapidApiKey?.trim() || undefined;

    let pending: Promise<ApiResult>;
    if (url.pathname === '/api/exercises') {
      pending = key
        ? cached('exercises', EXERCISES_TTL, () => handleExercises(key))
        : handleExercises(undefined);
    } else if (url.pathname === '/api/videos') {
      const q = url.searchParams.get('q');
      pending = key
        ? cached(`videos:${q?.toLowerCase()}`, VIDEOS_TTL, () => handleVideos(q, key))
        : handleVideos(q, undefined);
    } else {
      pending = Promise.resolve({ status: 404, body: { error: 'not-found' } });
    }

    pending
      .then((result) => {
        res.statusCode = result.status;
        for (const [k, v] of Object.entries(toResponseHeaders(result))) res.setHeader(k, v);
        res.end(JSON.stringify(result.body));
      })
      .catch(next);
  };

  return {
    name: 'redbeat-dev-api',
    configureServer(server) {
      server.middlewares.use(middleware);
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware);
    },
  };
}
