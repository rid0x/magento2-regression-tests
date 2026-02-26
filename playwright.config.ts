import { defineConfig, devices } from '@playwright/test';
import { ENV } from './config/env.config';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: ENV.isCI,
  retries: ENV.isCI ? ENV.CI_RETRIES : ENV.TEST_RETRIES,
  workers: ENV.isCI ? ENV.CI_WORKERS : ENV.WORKERS,
  timeout: ENV.DEFAULT_TIMEOUT,

  reporter: [
    ['html', { open: 'never' }],
    ['list'],
    ...(ENV.isCI ? [['github' as const]] : []),
    ['json', { outputFile: 'test-results/results.json' }],
  ],

  expect: {
    timeout: 10000,
  },

  use: {
    baseURL: ENV.BASE_URL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'on-first-retry',
    actionTimeout: ENV.ACTION_TIMEOUT,
    navigationTimeout: ENV.NAVIGATION_TIMEOUT,
    locale: 'pl-PL',
    extraHTTPHeaders: {
      'Accept-Language': 'pl-PL,pl;q=0.9,en;q=0.8',
    },
  },

  projects: [
    // ──────────────── Setup ────────────────
    {
      name: 'setup',
      testMatch: /.*\.setup\.ts/,
    },

    // ──────────────── Desktop Browsers ────────────────
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1920, height: 1080 },
      },
      dependencies: ['setup'],
    },
    {
      name: 'firefox',
      use: {
        ...devices['Desktop Firefox'],
        viewport: { width: 1920, height: 1080 },
      },
      dependencies: ['setup'],
    },
    {
      name: 'webkit',
      use: {
        ...devices['Desktop Safari'],
        viewport: { width: 1920, height: 1080 },
      },
      dependencies: ['setup'],
    },
    {
      name: 'edge',
      use: {
        ...devices['Desktop Edge'],
        viewport: { width: 1920, height: 1080 },
        channel: 'msedge',
      },
      dependencies: ['setup'],
    },

    // ──────────────── Mobile ────────────────
    {
      name: 'Mobile Chrome',
      use: {
        ...devices['Pixel 7'],
      },
      dependencies: ['setup'],
    },
    {
      name: 'Mobile Safari',
      use: {
        ...devices['iPhone 14'],
      },
      dependencies: ['setup'],
    },
    {
      name: 'Tablet',
      use: {
        ...devices['iPad (gen 7)'],
      },
      dependencies: ['setup'],
    },

    // ──────────────── API Tests ────────────────
    {
      name: 'api',
      testMatch: /tests\/api\/.*/,
      use: {
        baseURL: ENV.BASE_URL,
      },
    },
  ],
});
