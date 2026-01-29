import { test as base, expect as baseExpect, Page } from '@playwright/test';
import LoginPage from '../pages/LoginPage';
import { DashboardPage } from '../pages/ExamplePages';
import { createUserData, UserData } from '../utils/factory';

// Define fixture types
type MyFixtures = {
  loginPage: LoginPage;
  dashboardPage: DashboardPage;
  factory: {
    user: (overrides?: Partial<UserData>) => UserData;
  };
};

// Extend the base test with our fixtures
export const test = base.extend<MyFixtures>({
  // Provide a loginPage instance per test (uses the built-in `page` fixture)
  loginPage: async ({ page }, use) => {
    const lp = new LoginPage(page as Page);
    await use(lp);
  },

  export const expect = baseExpect;
  export type Fixtures = MyFixtures;

  // Provide a module-friendly entry for path-based imports like '@fixtures/pages.fixture'
  export default test;
    const dp = new DashboardPage(page as Page);
    await use(dp);
  },

  // Provide a small factory helper that uses Faker under the hood
  factory: async ({}, use) => {
    await use({
      user: (overrides?: Partial<UserData>) => createUserData(overrides),
    });
  },
});

export const expect = baseExpect;
export type Fixtures = MyFixtures;

// Usage in tests:
// import { test, expect } from '../src/fixtures/pages.fixture';
// test('example', async ({ loginPage, factory }) => {
//   const user = factory.user();
//   await loginPage.navigateToLogin();
//   await loginPage.login(user.email, user.password);
// });
