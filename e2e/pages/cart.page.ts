import { Page, Locator, expect } from '@playwright/test';

export class CartPage {
  readonly page: Page;
  readonly items: Locator;
  readonly total: Locator;
  readonly empty: Locator;
  readonly checkoutButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.items = page.getByTestId('cart-item');
    this.total = page.getByTestId('cart-total');
    this.empty = page.getByTestId('cart-empty');
    this.checkoutButton = page.getByTestId('checkout-btn');
  }

  async goto() {
    await this.page.goto('/cart');
  }

  row(slug: string) {
    return this.page.locator(`[data-testid="cart-item"][data-slug="${slug}"]`);
  }

  async incQty(slug: string) {
    await this.row(slug).getByTestId('item-inc').click();
  }

  async decQty(slug: string) {
    await this.row(slug).getByTestId('item-dec').click();
  }

  async remove(slug: string) {
    await this.row(slug).getByTestId('item-remove').click();
  }

  async checkout() {
    await this.checkoutButton.click();
  }

  async expectQty(slug: string, qty: number) {
    await expect(this.row(slug).getByTestId('item-qty')).toHaveText(qty.toString());
  }

  async expectSubtotal(slug: string, amount: string) {
    await expect(this.row(slug).getByTestId('item-subtotal')).toHaveText(amount);
  }

  async expectTotal(amount: string) {
    await expect(this.total).toHaveText(amount);
  }

  async expectEmpty() {
    await expect(this.empty).toBeVisible();
  }
}
