import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './base.page';
import { waitForMagentoLoad } from '../helpers/utils';

export class CartPage extends BasePage {
  readonly cartTable: Locator;
  readonly cartItems: Locator;
  readonly emptyCartMessage: Locator;

  // Item details
  readonly itemNames: Locator;
  readonly itemPrices: Locator;
  readonly itemQuantities: Locator;
  readonly itemSubtotals: Locator;
  readonly itemRemoveButtons: Locator;

  // Totals
  readonly subtotal: Locator;
  readonly grandTotal: Locator;
  readonly taxTotal: Locator;
  readonly shippingTotal: Locator;
  readonly discountTotal: Locator;

  // Actions
  readonly updateCartButton: Locator;
  readonly clearCartButton: Locator;
  readonly proceedToCheckoutButton: Locator;
  readonly continueShoppingLink: Locator;

  // Coupon
  readonly couponInput: Locator;
  readonly applyCouponButton: Locator;
  readonly cancelCouponButton: Locator;

  // Shipping estimate
  readonly countrySelect: Locator;
  readonly regionSelect: Locator;
  readonly postcodeInput: Locator;
  readonly estimateShippingButton: Locator;

  constructor(page: Page) {
    super(page);
    this.cartTable = page.locator('#shopping-cart-table');
    this.cartItems = page.locator('.cart.item, #shopping-cart-table tbody tr');
    this.emptyCartMessage = page.locator('.cart-empty');

    this.itemNames = page.locator('.cart.item .product-item-name a, .item-info .product-item-name a');
    this.itemPrices = page.locator('.cart.item .price .price, .item-info td.col.price .price');
    this.itemQuantities = page.locator('.cart.item input.qty, .item-info input.qty');
    this.itemSubtotals = page.locator('.cart.item .subtotal .price, .item-info td.col.subtotal .price');
    this.itemRemoveButtons = page.locator('.cart.item .action-delete, .item-info .action-delete');

    this.subtotal = page.locator('.totals.sub .price, #cart-totals .sub .price');
    this.grandTotal = page.locator('.totals.grand .price, #cart-totals .grand .price').first();
    this.taxTotal = page.locator('.totals-tax .price');
    this.shippingTotal = page.locator('.totals.shipping .price');
    this.discountTotal = page.locator('.totals .discount .price');

    this.updateCartButton = page.locator('button.action.update');
    this.clearCartButton = page.locator('#empty_cart_button');
    this.proceedToCheckoutButton = page.locator('button[data-role="proceed-to-checkout"], .action.primary.checkout');
    this.continueShoppingLink = page.locator('.action.continue');

    this.couponInput = page.locator('#coupon_code');
    this.applyCouponButton = page.locator('button[value="Apply Discount"], button.action.apply');
    this.cancelCouponButton = page.locator('button[value="Cancel Coupon"], button.action.cancel');

    this.countrySelect = page.locator('#cart-shipping-method select[name="country_id"]');
    this.regionSelect = page.locator('#cart-shipping-method select[name="region_id"]');
    this.postcodeInput = page.locator('#cart-shipping-method input[name="postcode"]');
    this.estimateShippingButton = page.locator('#cart-shipping-method button[type="submit"]');
  }

  async open(): Promise<void> {
    await this.goto('/checkout/cart/');
  }

  async getItemCount(): Promise<number> {
    return await this.cartItems.count();
  }

  async verifyCartIsEmpty(): Promise<void> {
    await expect(this.emptyCartMessage).toBeVisible();
  }

  async verifyCartHasItems(): Promise<void> {
    await expect(this.cartTable).toBeVisible({ timeout: 10000 });
    const count = await this.getItemCount();
    expect(count).toBeGreaterThan(0);
  }

  async updateItemQuantity(index: number, qty: number): Promise<void> {
    const qtyInput = this.itemQuantities.nth(index);
    await qtyInput.clear();
    await qtyInput.fill(qty.toString());
    await this.updateCartButton.click();
    await waitForMagentoLoad(this.page);
  }

  async removeItem(index: number = 0): Promise<void> {
    await this.itemRemoveButtons.nth(index).click();
    await waitForMagentoLoad(this.page);
  }

  async removeAllItems(): Promise<void> {
    while (true) {
      const count = await this.cartItems.count();
      if (count === 0) break;
      await this.removeItem(0);
      await this.page.waitForTimeout(1000);
    }
  }

  async getGrandTotal(): Promise<string> {
    return (await this.grandTotal.textContent())?.trim() || '';
  }

  async getSubtotal(): Promise<string> {
    return (await this.subtotal.textContent())?.trim() || '';
  }

  async applyCoupon(code: string): Promise<void> {
    // Expand coupon section if collapsed
    const couponToggle = this.page.locator('#block-discount-heading');
    if (await couponToggle.isVisible().catch(() => false)) {
      await couponToggle.click();
    }
    await this.couponInput.fill(code);
    await this.applyCouponButton.click();
    await waitForMagentoLoad(this.page);
  }

  async proceedToCheckout(): Promise<void> {
    await this.proceedToCheckoutButton.click();
    await waitForMagentoLoad(this.page);
    await this.page.waitForURL(/.*checkout.*/, { timeout: 30000 });
  }

  async getItemName(index: number = 0): Promise<string> {
    return (await this.itemNames.nth(index).textContent())?.trim() || '';
  }

  async getItemQuantity(index: number = 0): Promise<number> {
    const value = await this.itemQuantities.nth(index).inputValue();
    return parseInt(value || '0');
  }

  async verifyItemInCart(productName: string): Promise<void> {
    const item = this.page.locator('.cart.item .product-item-name a, .item-info .product-item-name a').filter({ hasText: productName });
    await expect(item.first()).toBeVisible();
  }
}
