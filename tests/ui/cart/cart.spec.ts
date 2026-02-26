import { test, expect } from '../../../src/fixtures/test.fixtures';
import { TestDataFactory } from '../../../src/data/test-data.factory';
import { waitForMagentoLoad } from '../../../src/helpers/utils';

test.describe('Shopping Cart @smoke @regression', () => {
  const simpleProduct = TestDataFactory.getSimpleProduct();
  const configurableProduct = TestDataFactory.getConfigurableProduct();

  // Helper: add a product to cart before test
  async function addProductToCart(
    page: import('@playwright/test').Page,
    productUrl: string,
    options?: { size?: string; color?: string }
  ) {
    const { ProductPage } = await import('.../../../src/pages');
    const productPage = new ProductPage(page);
    await productPage.open(productUrl);

    if (options?.size) await productPage.selectSize(options.size);
    if (options?.color) await productPage.selectColor(options.color);

    await productPage.addToCart();
    await productPage.verifyAddedToCartSuccess();
  }

  test.describe('Cart with Simple Product', () => {
    test.beforeEach(async ({ page }) => {
      await addProductToCart(page, simpleProduct.url);
    });

    test('should display product in cart @critical', async ({ cartPage }) => {
      await cartPage.open();
      await cartPage.verifyCartHasItems();
      await cartPage.verifyItemInCart(simpleProduct.name);
    });

    test('should show correct product name in cart', async ({ cartPage }) => {
      await cartPage.open();
      const name = await cartPage.getItemName(0);
      expect(name).toContain(simpleProduct.name);
    });

    test('should show quantity as 1', async ({ cartPage }) => {
      await cartPage.open();
      const qty = await cartPage.getItemQuantity(0);
      expect(qty).toBe(1);
    });

    test('should update item quantity @critical', async ({ cartPage }) => {
      await cartPage.open();
      await cartPage.updateItemQuantity(0, 3);
      await cartPage.waitForSuccessMessage();
      const qty = await cartPage.getItemQuantity(0);
      expect(qty).toBe(3);
    });

    test('should remove item from cart @critical', async ({ cartPage }) => {
      await cartPage.open();
      await cartPage.removeItem(0);
      await cartPage.verifyCartIsEmpty();
    });

    test('should display subtotal and grand total', async ({ cartPage }) => {
      await cartPage.open();
      const subtotal = await cartPage.getSubtotal();
      const grandTotal = await cartPage.getGrandTotal();
      expect(subtotal).toBeTruthy();
      expect(grandTotal).toBeTruthy();
    });

    test('should proceed to checkout from cart @critical', async ({ cartPage }) => {
      await cartPage.open();
      await cartPage.proceedToCheckout();
      await expect(cartPage.page).toHaveURL(/.*checkout.*/);
    });
  });

  test.describe('Cart with Configurable Product', () => {
    test('should show selected options in cart', async ({ page, cartPage }) => {
      await addProductToCart(page, configurableProduct.url, {
        size: configurableProduct.size,
        color: configurableProduct.color,
      });
      await cartPage.open();
      await cartPage.verifyCartHasItems();
      await cartPage.verifyItemInCart(configurableProduct.name);
    });
  });

  test.describe('Cart with Multiple Products', () => {
    test('should handle multiple products in cart', async ({ page, cartPage }) => {
      // Add simple product
      await addProductToCart(page, simpleProduct.url);

      // Add another simple product
      await addProductToCart(page, TestDataFactory.KNOWN_PRODUCTS.OVERNIGHT_DUFFLE.url);

      await cartPage.open();
      await cartPage.verifyCartHasItems();
      const count = await cartPage.getItemCount();
      expect(count).toBe(2);
    });
  });

  test.describe('Empty Cart', () => {
    test('should display empty cart message', async ({ cartPage }) => {
      await cartPage.open();
      await cartPage.verifyCartIsEmpty();
    });
  });

  test.describe('Mini Cart', () => {
    test('should show product in mini-cart @critical', async ({ page, homePage }) => {
      await addProductToCart(page, simpleProduct.url);
      await homePage.open();
      await homePage.openMiniCart();
      const miniCart = page.locator('.block-minicart');
      await expect(miniCart).toBeVisible();
      await expect(miniCart).toContainText(simpleProduct.name);
    });

    test('should update counter when product added', async ({ page, homePage }) => {
      await homePage.open();
      const countBefore = await homePage.getCartCount();
      await addProductToCart(page, simpleProduct.url);
      await homePage.open();
      await page.waitForTimeout(2000);
      const countAfter = await homePage.getCartCount();
      expect(countAfter).toBeGreaterThan(countBefore);
    });
  });

  test.describe('Coupon Code', () => {
    test('should show error for invalid coupon', async ({ page, cartPage }) => {
      await addProductToCart(page, simpleProduct.url);
      await cartPage.open();
      await cartPage.applyCoupon('INVALID_COUPON_CODE');
      await cartPage.waitForErrorMessage();
    });
  });
});
