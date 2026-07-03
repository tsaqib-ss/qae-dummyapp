import { test } from '../fixtures/test-fixtures';
import { ENV } from '../config/env';

const PRODUCT = 'wireless-headphones'; // $199.00

// Single critical-path E2E across the whole app. Runs logged-out (logs in itself),
// so it lives in the "logged-out" project — no storageState.

test.describe('Smoke', () => {
  test('critical path: login -> browse -> add to cart -> checkout -> order', async ({
    loginPage,
    headerPage,
    catalogPage,
    productDetailPage,
    cartPage,
    checkoutPage,
    ordersPage,
  }) => {
    // 1. Login
    await loginPage.goto();
    await loginPage.login({ email: ENV.demoUser.email, password: ENV.demoUser.password });
    await loginPage.confirmLoginSuccess();
    await headerPage.expectLoggedIn(ENV.demoUser.name);

    // 2. Browse catalog
    await catalogPage.goto();
    await catalogPage.expectLoaded();

    // 3. Open a product and add it to the cart
    await productDetailPage.goto(PRODUCT);
    await productDetailPage.expectPrice('$199.00');
    await productDetailPage.addToCart();
    await headerPage.expectCartCount(1);

    // 4. Cart -> checkout
    await headerPage.openCart();
    await cartPage.expectTotal('$199.00');
    await cartPage.checkout();

    // 5. Place the order
    await checkoutPage.expectTotal('$199.00');
    await checkoutPage.fillShipping({ address: '1 Smoke Test Blvd' });
    await checkoutPage.placeOrder();

    // 6. Order confirmation
    await ordersPage.expectDetailTotal('$199.00');
    await headerPage.expectCartCount(0);
  });
});
