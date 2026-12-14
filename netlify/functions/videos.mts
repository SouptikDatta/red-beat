import type { Config } from '@netlify/functions';
import { handleVideos, toResponseHeaders } from '../../server/rapidapi.ts';

/** GET /api/videos?q=…: YouTube search results, cached per query on Netlify's CDN for 7 days. */
export default async (req: Request) => {
  const q = new URL(req.url).searchParams.get('q');
  const result = await handleVideos(q, process.env.RAPIDAPI_KEY);
  return new Response(JSON.stringify(result.body), {
    status: result.status,
    headers: toResponseHeaders(result),
  });
};

export const config: Config = { path: '/api/videos', method: 'GET' };
