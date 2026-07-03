import { test } from '../fixtures/test-fixtures';

const LAMP = 'desk-lamp'; // $49.00

// Runs in the "user" project: authenticated via storageState (demo user).

test.describe('Order history', () => {
  test('placed order appears in history and detail', async ({
    productDetailPage,
    checkoutPage,
    ordersPage,
  }) => {
    // place an order
    await productDetailPage.goto(LAMP);
    await productDetailPage.addToCart();
    await checkoutPage.goto();
    await checkoutPage.fillShipping({ address: '456 History Ave' });
    await checkoutPage.placeOrder();
    await ordersPage.expectDetailTotal('$49.00');

    // history lists it
    await ordersPage.goto();
    await ordersPage.expectFirstContains('$49.00');

    // drill into detail
    await ordersPage.openFirst();
    await ordersPage.expectDetailTotal('$49.00');
  });
});
