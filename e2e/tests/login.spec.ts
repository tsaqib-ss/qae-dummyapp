import { test, expect } from '../fixtures/test-fixtures';
import { ENV } from '../config/env';

// Logged-out flows: registration, login, and the guest-checkout guard.
// Runs in the "logged-out" project (no storageState).

test.describe('Auth', () => {
  test('register a new user logs them in', async ({ registerPage, headerPage }) => {
    await registerPage.goto();
    const email = `user_${Date.now()}@example.com`;
    await registerPage.register({ name: 'New User', email, password: 'password123' });
    await expect(registerPage.page).toHaveURL('/');
    await headerPage.expectLoggedIn('New User');
  });

  test('login with demo credentials', async ({ loginPage, headerPage }) => {
    await loginPage.goto();
    await loginPage.login({ email: ENV.demoUser.email, password: ENV.demoUser.password });
    await loginPage.confirmLoginSuccess();
    await expect(headerPage.logoutButton).toBeVisible();
  });

  test('invalid login shows an error', async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.login({ email: ENV.demoUser.email, password: 'wrongpass' });
    await loginPage.expectError('Invalid email or password');
  });

  test('guest checkout redirects to login', async ({ productDetailPage, page }) => {
    await productDetailPage.goto('leather-wallet');
    await productDetailPage.addToCart();
    await page.goto('/checkout');
    await expect(page).toHaveURL(/\/login/);
  });
});
