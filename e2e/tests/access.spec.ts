import { test, expect } from '../fixtures/test-fixtures';

// Runs in the "user" project: authenticated as the demo user (role USER).
// Verifies a normal user has no admin access.

test.describe('Access control', () => {
  test('non-admin does not see the Admin link', async ({ page, headerPage }) => {
    await page.goto('/');
    await headerPage.expectAdminLinkHidden();
  });

  test('non-admin is redirected away from /admin', async ({ page }) => {
    await page.goto('/admin');
    await expect(page).toHaveURL('/');
  });
});
