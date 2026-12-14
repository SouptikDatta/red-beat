/// <reference types="vitest/config" />
import { fileURLToPath, URL } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { devApi } from './server/vite-dev-api.ts';

export default defineConfig(({ mode }) => {
  // Load ALL env vars (no VITE_ prefix filter) for the dev/preview API proxy only.
  // RAPIDAPI_KEY is never exposed to client code: only VITE_* vars are bundled.
  const env = loadEnv(mode, process.cwd(), '');
  // Absolute site URL for social previews: VITE_SITE_URL, or Netlify's build-time URL.
  const siteUrl = (env.VITE_SITE_URL || env.URL || '').replace(/\/$/, '');

  return {
    plugins: [
      react(),
      tailwindcss(),
      devApi({ rapidApiKey: env.RAPIDAPI_KEY }),
      {
        name: 'redbeat-site-url',
        transformIndexHtml: (html: string) => html.replaceAll('__SITE_URL__', siteUrl),
      },
    ],
    resolve: {
      alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
    },
    build: {
      target: 'es2022',
      chunkSizeWarningLimit: 700,
      rolldownOptions: {
        output: {
          // Long-lived vendor chunks: app deploys don't invalidate the framework cache.
          codeSplitting: {
            groups: [
              {
                name: 'react',
                test: /node_modules[\\/](react|react-dom|scheduler|react-router|cookie)[\\/]/,
                priority: 3,
              },
              {
                name: 'motion',
                test: /node_modules[\\/](motion|motion-dom|motion-utils|framer-motion|lenis)[\\/]/,
                priority: 2,
              },
              {
                name: 'data',
                test: /node_modules[\\/](@tanstack|idb-keyval|zustand)[\\/]/,
                priority: 1,
              },
            ],
          },
        },
      },
    },
    test: {
      environment: 'node',
      include: ['src/**/*.test.ts', 'server/**/*.test.ts'],
    },
  };
});
