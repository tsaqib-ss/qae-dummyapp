import { test } from '../fixtures/test-fixtures';

const HEADPHONES = 'wireless-headphones';
const MUG = 'ceramic-mug'; // $19.00

// Cart is client-side (localStorage) — no auth required (logged-out project).

test.describe('Cart', () => {
  test('add to cart from detail updates the badge', async ({ productDetailPage, headerPage }) => {
    await productDetailPage.goto(HEADPHONES);
    await productDetailPage.addToCart();
    await headerPage.expectCartCount(1);
  });

  test('add to cart directly from the product list', async ({ catalogPage, headerPage }) => {
    await catalogPage.goto();
    await catalogPage.addToCartByIndex(0);
    await headerPage.expectCartCount(1);
    await catalogPage.addToCartByIndex(1);
    await headerPage.expectCartCount(2);
  });

  test('qty stepper on detail adds multiple units', async ({ productDetailPage, headerPage }) => {
    await productDetailPage.goto(MUG);
    await productDetailPage.setQty(3);
    await productDetailPage.addToCart();
    await headerPage.expectCartCount(3);
  });

  test('edit qty and remove line, subtotal is correct', async ({ productDetailPage, headerPage, cartPage }) => {
    await productDetailPage.goto(MUG);
    await productDetailPage.addToCart();
    await headerPage.openCart();

    await cartPage.incQty(MUG); // qty 2
    await cartPage.expectQty(MUG, 2);
    await cartPage.expectSubtotal(MUG, '$38.00');
    await cartPage.expectTotal('$38.00');

    await cartPage.remove(MUG);
    await cartPage.expectEmpty();
  });
});
