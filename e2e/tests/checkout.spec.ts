import { test } from '../fixtures/test-fixtures';

const SPEAKER = 'bluetooth-speaker'; // $89.00

// Runs in the "user" project: already authenticated via storageState (demo user).

test.describe('Checkout', () => {
  test('full flow: add to cart -> checkout -> confirmation', async ({
    productDetailPage,
    headerPage,
    cartPage,
    checkoutPage,
    ordersPage,
  }) => {
    await productDetailPage.goto(SPEAKER);
    await productDetailPage.addToCart();
    await headerPage.openCart();
    await cartPage.checkout();

    await checkoutPage.expectTotal('$89.00');
    await checkoutPage.fillShipping({ address: '123 Test Street, QA City' });
    await checkoutPage.placeOrder();

    // lands on the order confirmation
    await ordersPage.expectDetailTotal('$89.00');
    await headerPage.expectCartCount(0);
  });
});
