import { Page, Locator, expect } from '@playwright/test';

export class CheckoutPage {
  readonly page: Page;
  readonly shipName: Locator;
  readonly shipAddress: Locator;
  readonly placeOrderButton: Locator;
  readonly total: Locator;
  readonly error: Locator;

  constructor(page: Page) {
    this.page = page;
    this.shipName = page.getByTestId('ship-name');
    this.shipAddress = page.getByTestId('ship-address');
    this.placeOrderButton = page.getByTestId('place-order');
    this.total = page.getByTestId('checkout-total');
    this.error = page.getByTestId('checkout-error');
  }

  async goto() {
    await this.page.goto('/checkout');
  }

  async fillShipping({ name, address }: { name?: string; address: string }) {
    if (name !== undefined) await this.shipName.fill(name);
    await this.shipAddress.fill(address);
  }

  async placeOrder() {
    await this.placeOrderButton.click();
  }

  async expectTotal(amount: string) {
    await expect(this.total).toHaveText(amount);
  }
}
