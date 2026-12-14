# RED BEAT: fitness club website & exercise library

A premium gym website with a 1,300+ exercise library, an interactive muscle map, YouTube form
tutorials, a workout planner and saved routines. Built with React 19, Vite, TypeScript and Tailwind CSS v4.

## Features

- **Home page**: a smoke-filled wordmark hero, exercise of the day, live library stats, training by body
  part, a muscle map teaser, an equipment showcase, membership plans, coaches and member stories.
- **Exercise library** (`/exercises`): instant search, body-part chips, target-muscle, equipment and
  difficulty filters, and sorting. Filters live in the URL, so every view can be shared.
- **Exercise pages** (`/exercises/:id`): an animated demo, step-by-step instructions, the primary and
  secondary muscles on a body map, YouTube tutorials in an in-page player, and three recommendation rails
  (same muscle, complete the session, same equipment).
- **Muscle map** (`/muscles`): tap any muscle to get the best exercises per level, a ready-made mini
  routine and video suggestions.
- **Planner** (`/planner`): goal, experience, days per week, equipment and session length produce a
  complete weekly split with sets, reps and rest. You can shuffle it, save it as routines or print it.
- **My workouts** (`/workouts`): saved exercises and editable routines (sets, reps, rest, ordering),
  stored on the device. No account is needed.
- Light, dark and system themes; fully responsive from 360 px; skeleton loading everywhere; smooth
  scrolling and reveal animations that respect _reduced motion_.

## Data sources and API quota

The RapidAPI free plan allows **600 requests a month**, so the site is built to use very few:

| What               | Source                                                                                                                       | How it's cached                                                                  |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| Exercise catalogue | [ExerciseDB](https://rapidapi.com/justin-WFnsXH_t6/api/exercisedb) via RapidAPI: **one** request returns all 1,324 exercises | Netlify CDN (shared by every visitor, 1 day) and the browser's IndexedDB (1 day) |
| Video tutorials    | [YouTube Search and Download](https://rapidapi.com/h0p3rwe/api/youtube-search-and-download) via RapidAPI                     | Netlify CDN and browser, 7 days per search                                       |

All filtering, search and recommendations run in the browser, at no extra requests. In practice the site
uses a few dozen requests a month.

**Photos first, no watermark:** ExerciseDB GIFs carry a watermark, so the library merges in the
public-domain [free-exercise-db](https://github.com/yuhonas/free-exercise-db) photos. The result is
about 1,950 exercises: all 1,324 from ExerciseDB plus the open-dataset ones it doesn't have. 264
ExerciseDB exercises are the same movement as an open-dataset entry
([`src/data/photo-matches.json`](src/data/photo-matches.json)). They show the clean photos, and the
detail page has a Photos / Animation switch to see the GIF. The default order lists photo exercises
first, and the GIF is also used if a photo fails to load. To rebuild the matches after a dataset
change, run `npm run photos`. It reads the dev server's cached catalogue, so it makes no RapidAPI
request. The matching is deliberately strict, because a photo of the wrong exercise is worse than a
watermark.

**Automatic fallback:** if the key is missing, invalid or out of quota, the site switches to the
public-domain [free-exercise-db](https://github.com/yuhonas/free-exercise-db) (873 exercises with photos).
Videos then fall back to "Watch on YouTube" links. The footer badge shows which dataset is live.

The RapidAPI key stays on the server: the browser calls `/api/exercises` and `/api/videos`, and Netlify
Functions (or the Vite dev server locally) add the key.

## Getting started

Requires **Node.js 22+**.

```bash
git clone https://github.com/SouptikDatta/golds-gym.git
cd golds-gym
npm install
cp .env.example .env   # then paste your RapidAPI key into RAPIDAPI_KEY
npm run dev            # http://localhost:5173
```

On RapidAPI, subscribe the key to both APIs above (the free plans are enough).

In development, API responses are cached on disk in `node_modules/.cache/redbeat-api` (1 day for exercises,
7 days for videos), so restarts and reloads don't use up your quota.

### Environment variables

| Variable           | Where                                               | Purpose                                                                       |
| ------------------ | --------------------------------------------------- | ----------------------------------------------------------------------------- |
| `RAPIDAPI_KEY`     | `.env` locally; Netlify site settings in production | Server-side only, never sent to the browser.                                  |
| `VITE_DATA_SOURCE` | optional                                            | Set to `free` to always use the open dataset (offline demos).                 |
| `VITE_SITE_URL`    | optional                                            | Absolute site URL for social previews. Netlify's `URL` is used automatically. |

Never commit `.env`. It is git-ignored.

## Deploying to Netlify

1. Push the repository and import it in Netlify. `netlify.toml` already sets the build command
   (`npm run build`), the publish folder (`dist`), the functions folder, SPA routing, caching and security
   headers.
2. In **Site configuration → Environment variables**, add `RAPIDAPI_KEY`.
3. Deploy. Old `/exercise/:id` links from the previous version redirect to `/exercises/:id`.

## Scripts

| Command                                           | Does                                                                                     |
| ------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| `npm run dev`                                     | Dev server with the local API proxy                                                      |
| `npm run build`                                   | Type-check and production build                                                          |
| `npm run preview`                                 | Serve the production build locally (API proxy included)                                  |
| `npm run lint` / `npm run typecheck` / `npm test` | ESLint, TypeScript, Vitest                                                               |
| `npm run format`                                  | Prettier (with Tailwind class sorting)                                                   |
| `npm run brand`                                   | Regenerate the logo, favicons, app icons and social image from `scripts/build-brand.mjs` |
| `npm run smoke`                                   | Regenerate the procedural red smoke texture used in the wordmarks                        |
| `npm run images -- <folder>`                      | Re-run the photo pipeline (cut-outs, crops, WebP) on a folder of source photos           |
| `npm run photos`                                  | Rebuild the ExerciseDB → open-dataset photo matches (`--report` lists them)              |

## Customising for a client

- **Brand copy, contact details, opening hours, plans, prices, coaches and stories:** `src/config/site.ts`.
  Plans, coaches and stories are sample content for the demo.
- **Colours and fonts:** the `@theme` block in `src/index.css`.
- **Logo:** edit the mark and wordmark in `scripts/build-brand.mjs`, then run `npm run brand`.

## Project structure

```text
netlify/functions/   API proxy (exercises, videos) for production
server/              Shared RapidAPI handlers + the Vite dev/preview proxy
scripts/             Brand, smoke texture and image pipelines
src/
  app/               Providers, layout, error boundary
  components/        brand/, exercise/, home/, layout/, ui/
  config/site.ts     Client-editable content
  hooks/             Catalogue/video queries, URL state, page title
  lib/               Data normalisation, search, recommendations, planner, muscle maps (+ tests)
  pages/             Route components (lazy-loaded)
  stores/            Theme, toasts, saved workouts (Zustand, persisted)
```

## Contributing

Contributions are welcome. If you have ideas for new features, improvements or bug fixes, please open an
issue or submit a pull request. Run `npm run lint`, `npm run typecheck` and `npm test` before opening one.

## Credits

Photo, data, icon and font credits are listed in [`src/assets/CREDITS.md`](src/assets/CREDITS.md).
Exercise data © ExerciseDB / free-exercise-db (Unlicense). Body map shapes are adapted from
react-body-highlighter (MIT).
