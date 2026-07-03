import { Page, Locator, expect } from '@playwright/test';

export class HeaderPage {
  readonly page: Page;
  readonly logo: Locator;
  readonly searchInput: Locator;
  readonly cartLink: Locator;
  readonly cartCount: Locator;
  readonly loginLink: Locator;
  readonly ordersLink: Locator;
  readonly adminLink: Locator;
  readonly userName: Locator;
  readonly logoutButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.logo = page.getByTestId('logo');
    this.searchInput = page.getByTestId('search-input');
    this.cartLink = page.getByTestId('cart-link');
    this.cartCount = page.getByTestId('cart-count');
    this.loginLink = page.getByTestId('login-link');
    this.ordersLink = page.getByTestId('orders-link');
    this.adminLink = page.getByTestId('admin-link');
    this.userName = page.getByTestId('user-name');
    this.logoutButton = page.getByTestId('logout-btn');
  }

  async search(term: string) {
    await this.searchInput.fill(term);
    await this.searchInput.press('Enter');
  }

  async openCart() {
    await this.cartLink.click();
  }

  async logout() {
    await this.logoutButton.click();
  }

  async expectCartCount(count: number) {
    if (count > 0) await expect(this.cartCount).toHaveText(count.toString());
    else await expect(this.cartCount).toHaveCount(0);
  }

  async expectLoggedIn(name: string) {
    await expect(this.userName).toHaveText(name);
    await expect(this.logoutButton).toBeVisible();
  }

  async expectLoggedOut() {
    await expect(this.loginLink).toBeVisible();
  }

  async expectAdminLinkHidden() {
    await expect(this.adminLink).toHaveCount(0);
  }
}
