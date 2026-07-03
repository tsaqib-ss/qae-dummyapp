import { test, expect } from '../fixtures/test-fixtures';

// Runs in the "admin" project: authenticated as admin via storageState.

test.describe('Admin CMS', () => {
  test('create, edit, delete a product end-to-end', async ({ adminPage, productDetailPage, page }) => {
    await adminPage.goto();
    await expect(page).toHaveURL('/admin');

    const name = 'QA Widget';
    const slug = `qa-widget-${Date.now()}`;

    // --- Create ---
    await adminPage.openNew();
    await expect(page).toHaveURL('/admin/new');
    await adminPage.fillForm({
      name,
      slug,
      description: 'A product created by the E2E suite.',
      price: '42.00',
      stock: '7',
      imageUrl: 'https://picsum.photos/seed/qa/600/600',
      categoryLabel: 'Accessories',
    });
    await adminPage.submitForm();

    await expect(page).toHaveURL('/admin');
    await adminPage.expectRowContains(name, '$42.00');

    // visible in the public catalog too
    await productDetailPage.goto(slug);
    await productDetailPage.expectName(name);
    await productDetailPage.expectPrice('$42.00');

    // --- Edit ---
    await adminPage.goto();
    await adminPage.editByName(name);
    await expect(page).toHaveURL(/\/admin\/.+\/edit/);
    await adminPage.fPrice.fill('55.00');
    await adminPage.submitForm();
    await expect(page).toHaveURL('/admin');
    await adminPage.expectRowContains(name, '$55.00');

    // --- Delete ---
    page.on('dialog', (d) => d.accept()); // confirm()
    await adminPage.deleteByName(name);
    await adminPage.expectRowGone(name);
  });
});
