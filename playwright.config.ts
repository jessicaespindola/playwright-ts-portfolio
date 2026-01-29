import { defineConfig } from '@playwright/test';
import dotenv from 'dotenv';
import path from 'path';

// Load environment variables from .env.local or .env
dotenv.config({ path: path.resolve(__dirname, '.env.local') });
dotenv.config({ path: path.resolve(__dirname, '.env') });

// Environment configuration
const ENV = (process.env.ENV || 'dev').toLowerCase();
const getBaseURL = (): string => {
  switch (ENV) {
    case 'staging':
      return process.env.STAGING_BASE_URL || 'https://staging.example.com';
    case 'prod':
    case 'production':
      return process.env.PROD_BASE_URL || 'https://app.example.com';
    case 'dev':
    default:
      return process.env.DEV_BASE_URL || 'http://localhost:3000';
  }
};

const getAPIURL = (): string => {
  switch (ENV) {
    case 'staging':
      return process.env.STAGING_API_URL || 'https://staging.example.com/api';
    case 'prod':
    case 'production':
      return process.env.PROD_API_URL || 'https://app.example.com/api';
    case 'dev':
    default:
      return process.env.DEV_API_URL || 'http://localhost:3000/api';
  }
};

// Playwright configuration
const headless = process.env.HEADLESS !== 'false';
const workers = parseInt(process.env.WORKERS || '4', 10);
const testTimeout = parseInt(process.env.TEST_TIMEOUT || '30000', 10);
const retries = parseInt(process.env.RETRIES || '1', 10);
const allureEnabled = process.env.ALLURE_ENABLED === 'true';
const storageState = process.env.STORAGE_STATE || 'storageState.json';

const reporters: any[] = [
  ['list'],
  ['html', { open: 'never' }],
];

// Add Allure reporter if enabled
if (allureEnabled) {
  reporters.push([
    'allure-playwright',
    {
      outputFolder: process.env.ALLURE_RESULTS_DIR || 'allure-results',
      deletePreviousResults: false,
    },
  ]);
}

export default defineConfig({
  testDir: 'tests',
  timeout: testTimeout,
  expect: { timeout: 5_000 },
  reporter: reporters,
  globalSetup: process.env.GLOBAL_SETUP_ENABLED === 'true' ? require.resolve('./global-setup') : undefined,
  fullyParallel: true,
  workers,
  retries,
  use: {
    headless,
    actionTimeout: 5_000,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    baseURL: getBaseURL(),
    storageState: storageState,
  },
  webServer: ENV === 'dev' ? {
    command: 'node server.js',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  } : undefined,
  projects: [
    { name: 'chromium', use: { browserName: 'chromium' } },
    { name: 'firefox', use: { browserName: 'firefox' } },
  ],
});

// Log configuration for debugging
if (process.env.LOG_LEVEL === 'debug') {
  console.log(`
  🎭 Playwright Configuration
  ├─ Environment: ${ENV}
  ├─ Base URL: ${getBaseURL()}
  ├─ API URL: ${getAPIURL()}
  ├─ Headless: ${headless}
  ├─ Workers: ${workers}
  ├─ Timeout: ${testTimeout}ms
  ├─ Retries: ${retries}
  ├─ Allure: ${allureEnabled}
  └─ Storage State: ${storageState}
  `);
}