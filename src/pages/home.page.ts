import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './base.page';

export class HomePage extends BasePage {
  readonly heroSlider: Locator;
  readonly hotSellersSection: Locator;
  readonly hotSellersProducts: Locator;
  readonly promoBlocks: Locator;

  constructor(page: Page) {
    super(page);
    this.heroSlider = page.locator('.home-main, .blocks-promo').first();
    this.hotSellersSection = page.locator('.block.widget .products-grid, .widget .product-items');
    this.hotSellersProducts = page.locator('.block.widget .product-item, .widget .product-item');
    this.promoBlocks = page.locator('.blocks-promo .block-promo');
  }

  async open(): Promise<void> {
    await this.goto('/');
  }

  async verifyHeroSliderIsVisible(): Promise<void> {
    await expect(this.heroSlider).toBeVisible();
  }

  async verifyHotSellersAreDisplayed(): Promise<void> {
    await expect(this.hotSellersProducts.first()).toBeVisible({ timeout: 10000 });
    const count = await this.hotSellersProducts.count();
    expect(count).toBeGreaterThan(0);
  }

  async getHotSellersCount(): Promise<number> {
    return await this.hotSellersProducts.count();
  }

  async clickHotSellerProduct(index: number = 0): Promise<void> {
    await this.hotSellersProducts.nth(index).locator('a.product-item-link').click();
  }

  async verifyPageLoaded(): Promise<void> {
    await expect(this.page).toHaveURL(/.*\/$/);
    await expect(this.logo).toBeVisible();
    await expect(this.navMenu).toBeVisible();
  }
}
