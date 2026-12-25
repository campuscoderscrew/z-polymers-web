import type { ComponentType } from 'react';
import { createBrowserRouter, Navigate } from 'react-router';
import BaseLayout from './layouts/BaseLayout';
import Home from './pages/Home';
import NotFound from './pages/NotFound';
import PageError from './pages/PageError';

const page = (load: () => Promise<{ default: ComponentType }>) => async () => ({ Component: (await load()).default });

export const router = createBrowserRouter([
  {
    element: <BaseLayout />,
    HydrateFallback: () => null,
    children: [
      {
        ErrorBoundary: PageError,
        children: [
          { path: '/', element: <Home /> },
          { path: '/material', lazy: page(() => import('./pages/Material')) },
          { path: '/material/fiber', lazy: page(() => import('./pages/Fiber')) },
          { path: '/applications', lazy: page(() => import('./pages/Applications')) },
          { path: '/z-cad', lazy: page(() => import('./pages/ZCad')) },
          { path: '/resources', lazy: page(() => import('./pages/Resources')) },
          { path: '/news/f/:slug', lazy: page(() => import('./pages/NewsPost')) },
          // Addresses from the previous z-polymers.com, so existing links keep working.
          { path: '/news', element: <Navigate to="/resources" replace /> },
          { path: '/product-info', element: <Navigate to="/material" replace /> },
          { path: '/about', lazy: page(() => import('./pages/About')) },
          { path: '/contact', lazy: page(() => import('./pages/Contact')) },
          { path: '/where-to-buy', lazy: page(() => import('./pages/WhereToBuy')) },
          { path: '*', element: <NotFound /> },
        ],
      },
    ],
  },
]);
