import { defineConfig, devices } from '@playwright/test'

/**
 * Browser tests against the app's own mock adapters (VITE_AUTH_MOCK=true).
 *
 * Every feature here has a mock, which is what makes this possible without a
 * backend: the specs drive the real components, the real router and the real
 * forms, and only the network boundary is replaced. That is the layer where
 * the bugs found by hand in this project actually lived, a nested form that
 * swallowed a submit, a Tailwind class conflict, a field that never committed
 * on blur; none of them would have been caught by a unit test and all of them
 * by a click.
 *
 * The trade is stated rather than hidden: this cannot catch a backend contract
 * that changed. That is what the backend's own integration suite is for, and
 * the seam between them is the mock adapters, which are typed against the same
 * contract the http adapters implement.
 */
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: 'http://localhost:4173',
    // Kept only for a failure: a passing run does not need artefacts, and a
    // failing one is unreadable without them.
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    // The built app, not the dev server: this should fail if the production
    // build breaks, which is the build people actually get.
    command: 'npm run build && npm run preview -- --port 4173',
    url: 'http://localhost:4173',
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
    env: { VITE_AUTH_MOCK: 'true' },
  },
})
