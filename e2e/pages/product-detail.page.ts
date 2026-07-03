import { Page, Locator, expect } from '@playwright/test';

export class ProductDetailPage {
  readonly page: Page;
  readonly name: Locator;
  readonly price: Locator;
  readonly stock: Locator;
  readonly qtyValue: Locator;
  readonly qtyInc: Locator;
  readonly qtyDec: Locator;
  readonly addToCartButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.name = page.getByTestId('detail-name');
    this.price = page.getByTestId('detail-price');
    this.stock = page.getByTestId('stock');
    this.qtyValue = page.getByTestId('qty-value');
    this.qtyInc = page.getByTestId('qty-inc');
    this.qtyDec = page.getByTestId('qty-dec');
    this.addToCartButton = page.getByTestId('add-to-cart');
  }

  async goto(slug: string) {
    await this.page.goto(`/product/${slug}`);
  }

  async setQty(qty: number) {
    while (Number(await this.qtyValue.innerText()) < qty) await this.qtyInc.click();
    while (Number(await this.qtyValue.innerText()) > qty) await this.qtyDec.click();
  }

  async addToCart() {
    await this.addToCartButton.click();
  }

  async expectName(name: string) {
    await expect(this.name).toHaveText(name);
  }

  async expectPrice(price: string) {
    await expect(this.price).toHaveText(price);
  }
}
