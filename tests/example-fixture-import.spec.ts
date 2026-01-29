import { test, expect } from '@fixtures/pages.fixture';

test('login with factory user using aliased import', async ({ loginPage, factory, dashboardPage }) => {
  const user = factory.user();
  await loginPage.navigateToLogin();
  await loginPage.login(user.email, user.password);
  await dashboardPage.verifyDashboardLoaded();
  const welcome = await dashboardPage.getWelcomeMessage();
  expect(welcome).toContain(user.firstName);
});
