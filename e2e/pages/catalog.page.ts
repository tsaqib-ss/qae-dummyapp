import { Page, Locator, expect } from '@playwright/test';

type SortOption = 'newest' | 'price_asc' | 'price_desc';

export class CatalogPage {
  readonly page: Page;
  readonly grid: Locator;
  readonly cards: Locator;
  readonly names: Locator;
  readonly prices: Locator;
  readonly sortSelect: Locator;
  readonly empty: Locator;

  constructor(page: Page) {
    this.page = page;
    this.grid = page.getByTestId('product-grid');
    this.cards = page.getByTestId('product-card');
    this.names = page.getByTestId('product-name');
    this.prices = page.getByTestId('product-price');
    this.sortSelect = page.getByTestId('sort-select');
    this.empty = page.getByTestId('empty');
  }

  async goto() {
    await this.page.goto('/');
  }

  categoryChip(slug: string) {
    return this.page.getByTestId(`category-${slug}`);
  }

  card(slug: string) {
    return this.page.locator(`[data-testid="product-card"][data-slug="${slug}"]`);
  }

  async filterByCategory(slug: string) {
    await this.categoryChip(slug).click();
  }

  async sortBy(option: SortOption) {
    await this.sortSelect.selectOption(option);
  }

  async addToCartByIndex(index: number) {
    await this.cards.nth(index).getByTestId('card-add-to-cart').click();
  }

  async openProduct(index = 0) {
    await this.cards.nth(index).getByRole('link').first().click();
  }

  async firstPriceText(): Promise<string> {
    return (await this.prices.first().innerText()).trim();
  }

  async expectCount(count: number) {
    await expect(this.cards).toHaveCount(count);
  }

  async expectLoaded() {
    await expect(this.grid).toBeVisible();
  }
}
