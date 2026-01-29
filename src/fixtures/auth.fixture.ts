import { test as base } from '@playwright/test';
import LoginPage from '@pages/LoginPage';

type MyFixtures = {
  loginAs: (username: string, password: string) => Promise<void>;
};

export const test = base.extend<MyFixtures>({
  loginAs: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await use(async (u: string, p: string) => {
      await loginPage.goto();
      await loginPage.login(u, p);
    });
  }
});