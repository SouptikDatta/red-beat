import type { Config } from '@netlify/functions';
import { handleExercises, toResponseHeaders } from '../../server/rapidapi.ts';

/** GET /api/exercises: the full ExerciseDB catalogue, cached on Netlify's CDN for 24h. */
export default async () => {
  const result = await handleExercises(process.env.RAPIDAPI_KEY);
  return new Response(JSON.stringify(result.body), {
    status: result.status,
    headers: toResponseHeaders(result),
  });
};

export const config: Config = { path: '/api/exercises', method: 'GET' };
