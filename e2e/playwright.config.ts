import { defineConfig, devices } from '@playwright/test';
import { ENV } from './config/env';

// Persisted login state (localStorage-based auth token), one per role.
export const STORAGE_STATE_USER = 'playwright/.auth/user.json';
export const STORAGE_STATE_ADMIN = 'playwright/.auth/admin.json';

// Isolated SQLite DB for tests, absolute so CLI + client agree on the path.
const TEST_DB = new URL('../apps/api/prisma/test.db', import.meta.url).pathname;
const DATABASE_URL = `file:${TEST_DB}`;

export default defineConfig({
  testDir: './tests',
  // Shared mutable SQLite DB -> run serially for deterministic order state.
  fullyParallel: false,
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
    ['json', { outputFile: 'report/results.json' }],
  ],
  // Playbook: seed Test Data through the BE API before any test runs.
  globalSetup: './global-setup.ts',
  use: {
    baseURL: ENV.baseURL,
    trace: 'on-first-retry',
    // app uses data-testid (Playwright's default) — no override needed.
  },
  projects: [
    // 1. Log in once per role, persist storageState.
    { name: 'setup', testMatch: /auth\.setup\.ts/ },

    // 2. Logged-out flows (own login) — no storageState.
    {
      name: 'logged-out',
      testMatch: /(login|catalog|cart|smoke)\.spec\.ts/,
      use: { ...devices['Desktop Chrome'] },
    },

    // 3. Authenticated as demo user (role USER).
    {
      name: 'user',
      testMatch: /(checkout|orders|access)\.spec\.ts/,
      use: { ...devices['Desktop Chrome'], storageState: STORAGE_STATE_USER },
      dependencies: ['setup'],
    },

    // 4. Authenticated as admin.
    {
      name: 'admin',
      testMatch: /admin\.spec\.ts/,
      use: { ...devices['Desktop Chrome'], storageState: STORAGE_STATE_ADMIN },
      dependencies: ['setup'],
    },
  ],
  webServer: [
    {
      // BE (APP) with TEST_MODE so /test/reset + /test/seed exist.
      command: 'pnpm --filter @qae/api run db:deploy && pnpm --filter @qae/api dev',
      cwd: '..',
      url: `${ENV.apiURL}/health`,
      timeout: 120_000,
      reuseExistingServer: !process.env.CI,
      env: {
        TEST_MODE: '1',
        DATABASE_URL,
        JWT_SECRET: 'e2e-secret',
        API_PORT: '3001',
        WEB_ORIGIN: ENV.baseURL,
      },
    },
    {
      // FE (APP)
      command: 'pnpm --filter @qae/web dev',
      cwd: '..',
      url: ENV.baseURL,
      timeout: 120_000,
      reuseExistingServer: !process.env.CI,
      env: { PUBLIC_API_URL: ENV.apiURL },
    },
  ],
});
