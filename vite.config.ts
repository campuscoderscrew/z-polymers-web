import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import pageFiles from './scripts/page-files.ts';
import vercel from './vercel.json' with { type: 'json' };

export default defineConfig({
  plugins: [react(), tailwindcss(), pageFiles()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  server: { port: 4321 },
  preview: { port: 4321, headers: Object.fromEntries(vercel.headers[0].headers.map(({ key, value }) => [key, value])) },
});
