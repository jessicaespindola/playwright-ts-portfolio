import { test, expect, request, chromium } from '@playwright/test';

// Example: authenticate via API, then inject token into browser context
// to avoid doing full UI login in each test.

const API_LOGIN_URL = process.env.API_LOGIN_URL || 'http://localhost:3000/api/login';

test('API login then inject token into browser context', async () => {
  // 1) Use Playwright's APIRequestContext to call the auth endpoint
  const apiRequest = await request.newContext();
  const resp = await apiRequest.post(API_LOGIN_URL, {
    data: {
      username: 'user@example.com',
      password: 'password123'
    }
  });

  expect(resp.ok()).toBeTruthy();
  const body = await resp.json();
  // Assume API returns a JSON like: { token: 'ey...' }
  const token = body.token;
  await apiRequest.dispose();

  // 2) Create a browser context and inject the token into localStorage
  const browser = await chromium.launch();
  const context = await browser.newContext();

  // Use addInitScript so the token is present before any page loads
  await context.addInitScript((t) => {
    // adjust the storage key to match your app (e.g., 'authToken')
    window.localStorage.setItem('authToken', t);
  }, token);

  const page = await context.newPage();
  await page.goto('http://localhost:3000/dashboard');

  // Now the page should be treated as authenticated by your app
  // Adjust assertions to your app's authenticated UI
  await expect(page.locator('text=Você está logado')).toBeVisible();

  await browser.close();
});
