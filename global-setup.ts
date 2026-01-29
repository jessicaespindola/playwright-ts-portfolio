import { FullConfig, chromium, request as playwrightRequest } from '@playwright/test';
import fs from 'fs';

// Global setup that prefers API authentication (fast) and falls back to UI login.
// It writes a `storageState.json` file (cookies + localStorage) consumed by tests.

export default async function globalSetup(config: FullConfig) {
  const STORAGE_PATH = config.projects?.[0]?.use?.storageState || 'storageState.json';

  const API_LOGIN_URL = process.env.API_LOGIN_URL || process.env.LOGIN_API_URL || '';
  const USERNAME = process.env.TEST_USER || 'user@example.com';
  const PASSWORD = process.env.TEST_PASS || 'password123';
  const STORAGE_KEY = process.env.AUTH_STORAGE_KEY || 'authToken';

  // If API login URL is provided, prefer API authentication
  if (API_LOGIN_URL) {
    console.log('🌐 global-setup: attempting API login to', API_LOGIN_URL);
    const apiRequest = await playwrightRequest.newContext();
    try {
      const resp = await apiRequest.post(API_LOGIN_URL, {
        data: { username: USERNAME, password: PASSWORD }
      });

      if (!resp.ok()) {
        throw new Error(`API login failed: ${resp.status()}`);
      }

      const body = await resp.json().catch(() => ({} as any));

      // Token-based auth (common case)
      const token = body.token || body.accessToken || '';

      // Launch a browser context and inject token into localStorage so app treats it as logged-in
      const browser = await chromium.launch();
      const context = await browser.newContext();

      if (token) {
        await context.addInitScript((key, t) => {
          try {
            window.localStorage.setItem(key, t);
          } catch (e) {
            // ignore
          }
        }, STORAGE_KEY, token as string);
      }

      // If API set cookies via Set-Cookie header, we could parse and add them here.
      // For simplicity we rely on token-in-localStorage approach.

      // Navigate once so any framework initialization runs and any storage is established
      const page = await context.newPage();
      await page.goto(process.env.BASE_URL || 'http://localhost:3000', { waitUntil: 'load' }).catch(() => {});

      // Persist storage state (cookies + localStorage)
      await context.storageState({ path: STORAGE_PATH });
      await browser.close();
      await apiRequest.dispose();
      console.log('✅ global-setup: storage saved to', STORAGE_PATH);
      return;
    } catch (err) {
      console.warn('⚠️ global-setup: API login failed, falling back to UI login —', err.message || err);
      await apiRequest.dispose();
    }
  }

  // Fallback: do UI login and save storage state
  console.log('🔁 global-setup: performing UI login fallback');
  const LOGIN_URL = process.env.LOGIN_URL || 'http://localhost:3000/login';
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto(LOGIN_URL, { waitUntil: 'load' }).catch(() => {});

  try {
    await page.fill('input[name="username"]', USERNAME);
    await page.fill('input[name="password"]', PASSWORD);
    await page.click('button[type="submit"]');
    await page.waitForURL('**/dashboard', { timeout: 10_000 }).catch(() => {});
  } catch (e) {
    console.warn('global-setup: UI login attempt had issues:', (e as Error).message);
  }

  const storage = await page.context().storageState();
  fs.writeFileSync(STORAGE_PATH, JSON.stringify(storage, null, 2));
  await browser.close();
  console.log('✅ global-setup: storage saved to', STORAGE_PATH);
}
