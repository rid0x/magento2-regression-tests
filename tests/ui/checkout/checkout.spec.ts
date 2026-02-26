import { test, expect } from '../../../src/fixtures/test.fixtures';
import { TestDataFactory } from '../../../src/data/test-data.factory';
import { ProductPage } from '../../../src/pages';
import { uniqueEmail } from '../../../src/helpers/utils';

test.describe('Checkout Process @smoke @regression', () => {
  const simpleProduct = TestDataFactory.getSimpleProduct();

  // Helper: add product and go to checkout
  async function setupCheckout(page: import('@playwright/test').Page) {
    const productPage = new ProductPage(page);
    await productPage.open(simpleProduct.url);
    await productPage.addToCart();
    await productPage.verifyAddedToCartSuccess();
  }

  test.describe('Guest Checkout', () => {
    test.beforeEach(async ({ page }) => {
      await setupCheckout(page);
    });

    test('should complete full guest checkout @critical', async ({ checkoutPage, cartPage }) => {
      await cartPage.open();
      await cartPage.proceedToCheckout();

      const address = TestDataFactory.createUSAddress();
      const email = uniqueEmail();

      await checkoutPage.completeGuestCheckout(email, address);
      await checkoutPage.verifyOrderSuccess();
    });

    test('should display shipping step first', async ({ checkoutPage, cartPage }) => {
      await cartPage.open();
      await cartPage.proceedToCheckout();
      await checkoutPage.verifyShippingStepActive();
    });

    test('should require email on shipping step', async ({ checkoutPage, cartPage }) => {
      await cartPage.open();
      await cartPage.proceedToCheckout();
      await expect(checkoutPage.emailInput).toBeVisible();
    });

    test('should show shipping methods after address entry', async ({ checkoutPage, cartPage }) => {
      await cartPage.open();
      await cartPage.proceedToCheckout();

      const address = TestDataFactory.createUSAddress();
      await checkoutPage.fillShippingAddress(address, uniqueEmail());

      await checkoutPage.selectShippingMethod();
      await expect(checkoutPage.flatRateShipping).toBeVisible();
    });

    test('should transition to payment step after shipping', async ({ checkoutPage, cartPage }) => {
      await cartPage.open();
      await cartPage.proceedToCheckout();

      const address = TestDataFactory.createUSAddress();
      await checkoutPage.fillShippingAddress(address, uniqueEmail());
      await checkoutPage.selectShippingMethod();
      await checkoutPage.proceedToPayment();
      await checkoutPage.verifyPaymentStepActive();
    });

    test('should show order summary in checkout', async ({ checkoutPage, cartPage }) => {
      await cartPage.open();
      await cartPage.proceedToCheckout();
      await checkoutPage.verifyOrderSummaryHasItems();
    });

    test('should display order number on success page', async ({ checkoutPage, cartPage }) => {
      await cartPage.open();
      await cartPage.proceedToCheckout();

      const address = TestDataFactory.createUSAddress();
      await checkoutPage.completeGuestCheckout(uniqueEmail(), address);

      const orderNumber = await checkoutPage.getOrderNumber();
      expect(orderNumber).toBeTruthy();
    });
  });

  test.describe('Checkout Validation', () => {
    test.beforeEach(async ({ page }) => {
      await setupCheckout(page);
    });

    test('should validate required shipping fields', async ({ checkoutPage, cartPage }) => {
      await cartPage.open();
      await cartPage.proceedToCheckout();

      // Try to proceed without filling form
      await checkoutPage.emailInput.fill(uniqueEmail());
      await checkoutPage.page.waitForTimeout(2000);
      await checkoutPage.nextButton.click();

      // Should show field-level validation errors
      const errors = checkoutPage.page.locator('.field-error, .mage-error');
      await expect(errors.first()).toBeVisible({ timeout: 5000 });
    });

    test('should validate email format', async ({ checkoutPage, cartPage }) => {
      await cartPage.open();
      await cartPage.proceedToCheckout();

      await checkoutPage.emailInput.fill('invalid-email');
      await checkoutPage.firstnameInput.click(); // Trigger blur
      await checkoutPage.page.waitForTimeout(1000);

      const emailError = checkoutPage.page.locator('#customer-email-error, .field-error');
      await expect(emailError.first()).toBeVisible({ timeout: 5000 });
    });
  });

  test.describe('Checkout from Different Entry Points', () => {
    test('should proceed to checkout from mini-cart', async ({ page, homePage }) => {
      const productPage = new ProductPage(page);
      await productPage.open(simpleProduct.url);
      await productPage.addToCart();
      await productPage.verifyAddedToCartSuccess();

      await homePage.open();
      await homePage.openMiniCart();

      const checkoutBtn = page.locator('.block-minicart .action.checkout, #top-cart-btn-checkout');
      await checkoutBtn.click();
      await page.waitForURL(/.*checkout.*/, { timeout: 15000 });
    });
  });
});
