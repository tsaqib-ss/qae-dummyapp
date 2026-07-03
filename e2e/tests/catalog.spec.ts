import { test, expect } from '../fixtures/test-fixtures';

// Catalog browsing — no auth required (logged-out project).

test.describe('Catalog', () => {
  test.beforeEach(async ({ catalogPage }) => {
    await catalogPage.goto();
  });

  test('grid loads seeded products', async ({ catalogPage }) => {
    await catalogPage.expectLoaded();
    await catalogPage.expectCount(16);
  });

  test('search filters products by name', async ({ headerPage, catalogPage }) => {
    await headerPage.search('headphones');
    await catalogPage.expectCount(1);
  });

  test('category filter narrows results', async ({ catalogPage }) => {
    await catalogPage.filterByCategory('audio');
    await catalogPage.expectCount(4);
  });

  test('sort by price ascending orders cheapest first', async ({ catalogPage }) => {
    await catalogPage.sortBy('price_asc');
    // cheapest seeded product = USB-C Cable ($15.00)
    expect(await catalogPage.firstPriceText()).toBe('$15.00');
  });
});
