import { test, expect } from '../../../src/fixtures/test.fixtures';
import { TestDataFactory } from '../../../src/data/test-data.factory';

test.describe('Product Page @smoke @regression', () => {
  const simpleProduct = TestDataFactory.getSimpleProduct();
  const configurableProduct = TestDataFactory.getConfigurableProduct();

  test.describe('Simple Product (Bag)', () => {
    test.beforeEach(async ({ productPage }) => {
      await productPage.open(simpleProduct.url);
    });

    test('should display product details correctly @critical', async ({ productPage }) => {
      await productPage.verifyProductPageLoaded();
      const name = await productPage.getProductName();
      expect(name).toContain(simpleProduct.name);
    });

    test('should display product price', async ({ productPage }) => {
      const price = await productPage.getProductPrice();
      expect(price).toBeTruthy();
    });

    test('should display product images', async ({ productPage }) => {
      await productPage.verifyProductImages();
    });

    test('should have default quantity of 1', async ({ productPage }) => {
      await productPage.verifyQuantityInput();
    });

    test('should add simple product to cart @critical', async ({ productPage }) => {
      await productPage.addToCart();
      await productPage.verifyAddedToCartSuccess();
    });

    test('should add multiple quantities to cart', async ({ productPage }) => {
      await productPage.addToCart({ qty: 3 });
      await productPage.verifyAddedToCartSuccess();
    });

    test('should update mini-cart count after adding product', async ({ productPage }) => {
      const countBefore = await productPage.getCartCount();
      await productPage.addToCart();
      await productPage.verifyAddedToCartSuccess();
      // Wait for counter to update
      await productPage.page.waitForTimeout(2000);
      const countAfter = await productPage.getCartCount();
      expect(countAfter).toBeGreaterThan(countBefore);
    });
  });

  test.describe('Configurable Product (Clothing)', () => {
    test.beforeEach(async ({ productPage }) => {
      await productPage.open(configurableProduct.url);
    });

    test('should display size options', async ({ productPage }) => {
      await productPage.verifySizeOptionsAvailable();
    });

    test('should display color options', async ({ productPage }) => {
      await productPage.verifyColorOptionsAvailable();
    });

    test('should require size and color selection before adding to cart', async ({ productPage }) => {
      await productPage.addToCartButton.click();
      // Should show validation - product not added without options
      const successVisible = await productPage.successMessage.isVisible({ timeout: 3000 }).catch(() => false);
      expect(successVisible).toBeFalsy();
    });

    test('should add configurable product with options to cart @critical', async ({ productPage }) => {
      await productPage.addToCart({
        size: configurableProduct.size,
        color: configurableProduct.color,
      });
      await productPage.verifyAddedToCartSuccess();
    });

    test('should highlight selected size option', async ({ productPage }) => {
      await productPage.selectSize('M');
      const sizeOption = productPage.page.locator('.swatch-attribute.size .swatch-option[option-label="M"], .swatch-attribute.size .swatch-option[aria-label="M"]');
      await expect(sizeOption).toHaveClass(/selected/);
    });

    test('should highlight selected color option', async ({ productPage }) => {
      await productPage.selectColor('Blue');
      const colorOption = productPage.page.locator('.swatch-attribute.color .swatch-option[option-label="Blue"], .swatch-attribute.color .swatch-option[aria-label="Blue"]');
      await expect(colorOption).toHaveClass(/selected/);
    });
  });

  test.describe('Product Page Navigation', () => {
    test('should navigate to product from category listing', async ({ categoryPage, productPage }) => {
      await categoryPage.open('/gear/bags.html');
      await categoryPage.clickProduct(0);
      await productPage.verifyProductPageLoaded();
    });

    test('should show breadcrumb on product page', async ({ productPage }) => {
      await productPage.open(simpleProduct.url);
      await productPage.verifyBreadcrumb(['Gear', 'Bags']);
    });
  });

  test.describe('Product Reviews Tab', () => {
    test('should switch to reviews tab', async ({ productPage }) => {
      await productPage.open(TestDataFactory.KNOWN_PRODUCTS.RADIANT_TEE.url);
      await productPage.switchToReviewsTab();
      await expect(productPage.reviewForm).toBeVisible();
    });
  });
});
