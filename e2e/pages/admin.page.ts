import { Page, Locator, expect } from '@playwright/test';

export interface ProductFormData {
  name: string;
  slug: string;
  description: string;
  price: string;
  stock: string;
  imageUrl?: string;
  categoryLabel: string; 
}

export class AdminPage {
  readonly page: Page;
  readonly table: Locator;
  readonly rows: Locator;
  readonly total: Locator;
  readonly newProductButton: Locator;
  // form fields
  readonly fName: Locator;
  readonly fSlug: Locator;
  readonly fDescription: Locator;
  readonly fPrice: Locator;
  readonly fStock: Locator;
  readonly fImage: Locator;
  readonly fCategory: Locator;
  readonly fSubmit: Locator;

  constructor(page: Page) {
    this.page = page;
    this.table = page.getByTestId('admin-product-table');
    this.rows = page.getByTestId('admin-row');
    this.total = page.getByTestId('product-total');
    this.newProductButton = page.getByTestId('new-product');
    this.fName = page.getByTestId('f-name');
    this.fSlug = page.getByTestId('f-slug');
    this.fDescription = page.getByTestId('f-description');
    this.fPrice = page.getByTestId('f-price');
    this.fStock = page.getByTestId('f-stock');
    this.fImage = page.getByTestId('f-image');
    this.fCategory = page.getByTestId('f-category');
    this.fSubmit = page.getByTestId('f-submit');
  }

  async goto() {
    await this.page.goto('/admin');
  }

  rowByName(name: string) {
    return this.page.getByTestId('admin-row').filter({ hasText: name });
  }

  async openNew() {
    await this.newProductButton.click();
  }

  async fillForm(data: ProductFormData) {
    await this.fName.fill(data.name);
    await this.fSlug.fill(data.slug);
    await this.fDescription.fill(data.description);
    await this.fPrice.fill(data.price);
    await this.fStock.fill(data.stock);
    if (data.imageUrl) await this.fImage.fill(data.imageUrl);
    await this.fCategory.selectOption({ label: data.categoryLabel });
  }

  async submitForm() {
    await this.fSubmit.click();
  }

  async editByName(name: string) {
    await this.rowByName(name).getByTestId('edit-btn').click();
  }

  async deleteByName(name: string) {
    await this.rowByName(name).getByTestId('delete-btn').click();
  }

  async expectRowContains(name: string, text: string) {
    await expect(this.rowByName(name)).toContainText(text);
  }

  async expectRowGone(name: string) {
    await expect(this.rowByName(name)).toHaveCount(0);
  }
}
