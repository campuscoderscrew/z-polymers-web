import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  use: { baseURL: 'http://localhost:4399', channel: 'chrome' },
  projects: [
    { name: 'desktop-dark', use: { viewport: { width: 1280, height: 900 }, colorScheme: 'dark' } },
    { name: 'phone-light', use: { viewport: { width: 375, height: 800 }, colorScheme: 'light', hasTouch: true } },
  ],
  webServer: [
    { command: 'npm run preview -- --port 4399 --strictPort', url: 'http://localhost:4399' },
    // The same site with a form service set, for e2e/contact-send.spec.ts.
    {
      command: 'npm run dev -- --port 4398 --strictPort',
      url: 'http://localhost:4398',
      env: { VITE_CONTACT_ENDPOINT: '/test-form-service' },
    },
  ],
});
