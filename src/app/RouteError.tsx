import { isRouteErrorResponse, Link, useRouteError } from 'react-router';
import { Logo } from '@/components/brand/Logo';

/** Last-resort error screen (also catches stale chunks after a redeploy). */
export function RouteError() {
  const error = useRouteError();
  const chunkError =
    error instanceof Error &&
    /dynamically imported module|Loading chunk|Failed to fetch/i.test(error.message);
  const message = isRouteErrorResponse(error)
    ? `${error.status} · ${error.statusText}`
    : chunkError
      ? 'A new version of the site is available.'
      : 'Something went wrong on our side.';

  return (
    <div className="theme-dark grid min-h-dvh place-items-center bg-night px-6 text-center text-white">
      <div className="flex max-w-md flex-col items-center gap-6">
        <Logo className="h-8 w-auto text-white" animated />
        <h1 className="display text-5xl">Lost the beat</h1>
        <p className="text-sm text-white/60">{message}</p>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="h-11 bg-brand px-5 font-mono text-xs tracking-widest text-white uppercase"
          >
            Reload
          </button>
          <Link
            to="/"
            reloadDocument
            className="grid h-11 place-items-center border border-white/20 px-5 font-mono text-xs tracking-widest uppercase"
          >
            Home
          </Link>
        </div>
      </div>
    </div>
  );
}
