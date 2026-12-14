import { ReactLenis, useLenis } from 'lenis/react';
import { useEffect, useRef } from 'react';
import { Outlet, ScrollRestoration, useLocation, useNavigationType } from 'react-router';
import { RouteProgress, Toaster } from '@/components/layout/Chrome';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { useApplyTheme } from '@/stores/theme';

/**
 * Jump to top on new pages, and to #anchors (e.g. /#membership) once they render.
 * Filter changes (replace navigations on the same path) keep the scroll position.
 */
function ScrollManager() {
  const lenis = useLenis();
  const { pathname, hash, search } = useLocation();
  const navType = useNavigationType();
  const prevPath = useRef(pathname);

  useEffect(() => {
    if (!lenis) return;
    const pathChanged = prevPath.current !== pathname;
    prevPath.current = pathname;
    if (hash) {
      let tries = 0;
      const seek = () => {
        const el = document.getElementById(decodeURIComponent(hash.slice(1)));
        if (el) lenis.scrollTo(el, { offset: -90, duration: 1.2 });
        else if (tries++ < 20) window.setTimeout(seek, 100);
      };
      seek();
    } else if (navType === 'PUSH' || (navType === 'REPLACE' && pathChanged)) {
      lenis.scrollTo(0, { immediate: true, force: true });
    }
  }, [lenis, pathname, hash, search, navType]);

  return null;
}

export function RootLayout() {
  useApplyTheme();
  return (
    <ReactLenis root options={{ lerp: 0.11, wheelMultiplier: 1, smoothWheel: true }}>
      <RouteProgress />
      <Navbar />
      <main id="main" className="min-h-dvh">
        <Outlet />
      </main>
      <Footer />
      <Toaster />
      <ScrollManager />
      <ScrollRestoration />
    </ReactLenis>
  );
}
