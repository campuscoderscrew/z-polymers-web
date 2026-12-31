import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router';
import './lib/historyKey';
import { router } from './router';
import './styles/global.css';

// The HTML file carries this page's tags for link previews. From here on <Seo> looks after them.
document.querySelectorAll('[data-seo]').forEach((tag) => tag.remove());

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
