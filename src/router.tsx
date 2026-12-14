import type { ComponentType } from 'react';
import { createBrowserRouter } from 'react-router';
import { RootLayout } from './app/RootLayout';
import { RouteError } from './app/RouteError';
import { PageSkeleton } from './components/ui/Skeleton';

const page = (load: () => Promise<{ default: ComponentType }>) => async () => ({
  Component: (await load()).default,
});

export const router = createBrowserRouter([
  {
    path: '/',
    Component: RootLayout,
    ErrorBoundary: RouteError,
    HydrateFallback: PageSkeleton,
    children: [
      { index: true, lazy: page(() => import('./pages/Home')) },
      { path: 'exercises', lazy: page(() => import('./pages/Exercises')) },
      { path: 'exercises/:id', lazy: page(() => import('./pages/ExerciseDetail')) },
      { path: 'muscles', lazy: page(() => import('./pages/Muscles')) },
      { path: 'workouts', lazy: page(() => import('./pages/Workouts')) },
      { path: 'planner', lazy: page(() => import('./pages/Planner')) },
      // Old URLs from the previous version of the site.
      { path: 'exercise/:id', lazy: page(() => import('./pages/LegacyRedirect')) },
      { path: '*', lazy: page(() => import('./pages/NotFound')) },
    ],
  },
]);
