import { test as setup, expect } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { STORAGE_STATE_USER, STORAGE_STATE_ADMIN } from '../playwright.config';
import { ENV } from '../config/env';

// The Playbook (globalSetup) has already seeded demo + admin users via the BE API,
// so these logins are guaranteed to succeed.

setup('authenticate as user', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login({ email: ENV.demoUser.email, password: ENV.demoUser.password });
  await loginPage.confirmLoginSuccess();
  // auth token lives in localStorage — persist the whole origin state.
  await expect(page.getByTestId('logout-btn')).toBeVisible();
  await page.context().storageState({ path: STORAGE_STATE_USER });
});

setup('authenticate as admin', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login({ email: ENV.adminUser.email, password: ENV.adminUser.password });
  await loginPage.confirmLoginSuccess();
  await expect(page.getByTestId('admin-link')).toBeVisible();
  await page.context().storageState({ path: STORAGE_STATE_ADMIN });
});
