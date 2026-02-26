import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './base.page';
import { waitForMagentoLoad } from '../helpers/utils';
import { AddressData } from '../types';

export class CheckoutPage extends BasePage {
  // ──── Progress Bar ────
  readonly progressBar: Locator;
  readonly shippingStep: Locator;
  readonly paymentStep: Locator;

  // ──── Shipping Step ────
  readonly emailInput: Locator;
  readonly firstnameInput: Locator;
  readonly lastnameInput: Locator;
  readonly companyInput: Locator;
  readonly streetInput: Locator;
  readonly cityInput: Locator;
  readonly regionSelect: Locator;
  readonly regionInput: Locator;
  readonly postcodeInput: Locator;
  readonly countrySelect: Locator;
  readonly telephoneInput: Locator;

  readonly shippingMethods: Locator;
  readonly flatRateShipping: Locator;
  readonly freeShipping: Locator;
  readonly nextButton: Locator;

  // ──── Payment Step ────
  readonly paymentMethods: Locator;
  readonly checkMoneyOrder: Locator;
  readonly placeOrderButton: Locator;
  readonly billingAddressForm: Locator;

  // ──── Order Summary ────
  readonly orderSummary: Locator;
  readonly orderItems: Locator;
  readonly orderTotal: Locator;

  // ──── Success Page ────
  readonly successTitle: Locator;
  readonly orderNumber: Locator;
  readonly continueShoppingButton: Locator;

  constructor(page: Page) {
    super(page);

    // Progress
    this.progressBar = page.locator('.opc-progress-bar');
    this.shippingStep = page.locator('.opc-progress-bar-item._active').filter({ hasText: /shipping|wysyłk/i });
    this.paymentStep = page.locator('.opc-progress-bar-item._active').filter({ hasText: /payment|płatn/i });

    // Shipping form
    this.emailInput = page.locator('#customer-email');
    this.firstnameInput = page.locator('input[name="firstname"]');
    this.lastnameInput = page.locator('input[name="lastname"]');
    this.companyInput = page.locator('input[name="company"]');
    this.streetInput = page.locator('input[name="street[0]"]');
    this.cityInput = page.locator('input[name="city"]');
    this.regionSelect = page.locator('select[name="region_id"]');
    this.regionInput = page.locator('input[name="region"]');
    this.postcodeInput = page.locator('input[name="postcode"]');
    this.countrySelect = page.locator('select[name="country_id"]');
    this.telephoneInput = page.locator('input[name="telephone"]');

    // Shipping methods
    this.shippingMethods = page.locator('#checkout-shipping-method-load .table-checkout-shipping-method');
    this.flatRateShipping = page.locator('input[value="flatrate_flatrate"]');
    this.freeShipping = page.locator('input[value="freeshipping_freeshipping"]');
    this.nextButton = page.locator('button.continue, button[data-role="opc-continue"]');

    // Payment
    this.paymentMethods = page.locator('.payment-methods');
    this.checkMoneyOrder = page.locator('#checkmo');
    this.placeOrderButton = page.locator('button.action.primary.checkout[title="Place Order"], button.action.checkout[title="Złóż zamówienie"], .payment-method._active button.action.primary.checkout');
    this.billingAddressForm = page.locator('.billing-address-form');

    // Summary
    this.orderSummary = page.locator('.opc-block-summary');
    this.orderItems = page.locator('.opc-block-summary .product-item');
    this.orderTotal = page.locator('.opc-block-summary .grand.totals .price');

    // Success
    this.successTitle = page.locator('.checkout-success .page-title span');
    this.orderNumber = page.locator('.checkout-success .order-number strong, .checkout-success a[href*="order"]');
    this.continueShoppingButton = page.locator('.checkout-success .action.primary.continue');
  }

  async open(): Promise<void> {
    await this.goto('/checkout/');
  }

  /**
   * Fill shipping address form (guest checkout)
   */
  async fillShippingAddress(address: AddressData, email?: string): Promise<void> {
    if (email) {
      await this.emailInput.waitFor({ state: 'visible', timeout: 15000 });
      await this.emailInput.fill(email);
      // Wait for email validation
      await this.page.waitForTimeout(2000);
    }

    await this.firstnameInput.fill(address.firstname);
    await this.lastnameInput.fill(address.lastname);
    if (address.company) {
      await this.companyInput.fill(address.company);
    }
    await this.streetInput.fill(address.street[0]);
    await this.cityInput.fill(address.city);

    await this.countrySelect.selectOption(address.countryId);
    await this.page.waitForTimeout(1000); // Wait for region dropdown to update

    // Try select first, fallback to input
    if (await this.regionSelect.isVisible().catch(() => false)) {
      try {
        await this.regionSelect.selectOption({ label: address.region });
      } catch {
        // Region might be text input for some countries
        if (await this.regionInput.isVisible().catch(() => false)) {
          await this.regionInput.fill(address.region);
        }
      }
    } else if (await this.regionInput.isVisible().catch(() => false)) {
      await this.regionInput.fill(address.region);
    }

    await this.postcodeInput.fill(address.postcode);
    await this.telephoneInput.fill(address.telephone);
  }

  /**
   * Select shipping method
   */
  async selectShippingMethod(method: 'flat_rate' | 'free' = 'flat_rate'): Promise<void> {
    await this.shippingMethods.waitFor({ state: 'visible', timeout: 20000 });

    if (method === 'free' && await this.freeShipping.isVisible().catch(() => false)) {
      await this.freeShipping.check();
    } else {
      await this.flatRateShipping.check();
    }
  }

  /**
   * Proceed from shipping to payment step
   */
  async proceedToPayment(): Promise<void> {
    await this.nextButton.click();
    await waitForMagentoLoad(this.page);
    // Wait for payment section to load
    await this.paymentMethods.waitFor({ state: 'visible', timeout: 20000 });
  }

  /**
   * Select payment method and place order
   */
  async placeOrder(paymentMethod: 'checkmo' = 'checkmo'): Promise<void> {
    // Wait for payment methods to be available
    await this.page.waitForTimeout(2000);

    if (paymentMethod === 'checkmo') {
      const checkmo = this.page.locator('#checkmo, input[id="checkmo"]');
      if (await checkmo.isVisible().catch(() => false)) {
        await checkmo.check();
      }
    }

    await this.page.waitForTimeout(1000);
    await this.placeOrderButton.waitFor({ state: 'visible', timeout: 15000 });
    await this.placeOrderButton.click();
    await waitForMagentoLoad(this.page);
  }

  /**
   * Complete entire guest checkout flow
   */
  async completeGuestCheckout(email: string, address: AddressData): Promise<void> {
    await this.fillShippingAddress(address, email);
    await this.selectShippingMethod();
    await this.proceedToPayment();
    await this.placeOrder();
  }

  /**
   * Verify checkout success
   */
  async verifyOrderSuccess(): Promise<void> {
    await this.page.waitForURL(/.*success.*/, { timeout: 30000 });
    await expect(this.orderNumber).toBeVisible({ timeout: 15000 });
  }

  /**
   * Get the order number from success page
   */
  async getOrderNumber(): Promise<string> {
    await this.orderNumber.waitFor({ state: 'visible', timeout: 10000 });
    return (await this.orderNumber.textContent())?.trim() || '';
  }

  /**
   * Verify order summary shows items
   */
  async verifyOrderSummaryHasItems(): Promise<void> {
    await expect(this.orderSummary).toBeVisible();
    const itemCount = await this.orderItems.count();
    expect(itemCount).toBeGreaterThan(0);
  }

  /**
   * Verify shipping step is active
   */
  async verifyShippingStepActive(): Promise<void> {
    await expect(this.page.locator('#shipping')).toBeVisible({ timeout: 15000 });
  }

  /**
   * Verify payment step is active
   */
  async verifyPaymentStepActive(): Promise<void> {
    await expect(this.paymentMethods).toBeVisible({ timeout: 15000 });
  }
}
