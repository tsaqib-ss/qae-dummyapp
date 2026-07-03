import { Page, Locator, expect } from '@playwright/test';

export class OrdersPage {
  readonly page: Page;
  readonly list: Locator;
  readonly rows: Locator;
  readonly empty: Locator;
  // order detail
  readonly detail: Locator;
  readonly detailStatus: Locator;
  readonly detailTotal: Locator;

  constructor(page: Page) {
    this.page = page;
    this.list = page.getByTestId('orders-list');
    this.rows = page.getByTestId('order-row');
    this.empty = page.getByTestId('orders-empty');
    this.detail = page.getByTestId('order-detail');
    this.detailStatus = page.getByTestId('order-status');
    this.detailTotal = page.getByTestId('order-total');
  }

  async goto() {
    await this.page.goto('/orders');
  }

  async openFirst() {
    await this.rows.first().click();
  }

  async expectFirstContains(text: string) {
    await expect(this.rows.first()).toContainText(text);
  }

  async expectDetailTotal(amount: string) {
    await expect(this.detail).toBeVisible();
    await expect(this.detailTotal).toHaveText(amount);
  }
}
