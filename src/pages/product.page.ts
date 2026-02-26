import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './base.page';
import { waitForMagentoLoad } from '../helpers/utils';

export class ProductPage extends BasePage {
  readonly productName: Locator;
  readonly productPrice: Locator;
  readonly productSku: Locator;
  readonly productDescription: Locator;
  readonly productImage: Locator;
  readonly productGallery: Locator;

  readonly quantityInput: Locator;
  readonly addToCartButton: Locator;
  readonly addToWishlistButton: Locator;
  readonly addToCompareButton: Locator;

  // Configurable product options
  readonly sizeOptions: Locator;
  readonly colorOptions: Locator;

  // Reviews
  readonly reviewsTab: Locator;
  readonly reviewsList: Locator;
  readonly reviewForm: Locator;

  // Related products
  readonly relatedProducts: Locator;
  readonly upsellProducts: Locator;

  constructor(page: Page) {
    super(page);
    this.productName = page.locator('.page-title span, h1.page-title span').first();
    this.productPrice = page.locator('.product-info-main .price-wrapper .price, .product-info-price .price').first();
    this.productSku = page.locator('.product.attribute.sku .value');
    this.productDescription = page.locator('.product.attribute.description');
    this.productImage = page.locator('.fotorama__stage .fotorama__img, .product.media img').first();
    this.productGallery = page.locator('.fotorama, .product.media');

    this.quantityInput = page.locator('#qty');
    this.addToCartButton = page.locator('#product-addtocart-button');
    this.addToWishlistButton = page.locator('a.action.towishlist').first();
    this.addToCompareButton = page.locator('a.action.tocompare').first();

    this.sizeOptions = page.locator('.swatch-attribute.size .swatch-option');
    this.colorOptions = page.locator('.swatch-attribute.color .swatch-option');

    this.reviewsTab = page.locator('#tab-label-reviews');
    this.reviewsList = page.locator('#customer-reviews');
    this.reviewForm = page.locator('#review-form');

    this.relatedProducts = page.locator('.block.related .product-item');
    this.upsellProducts = page.locator('.block.upsell .product-item');
  }

  async open(productUrl: string): Promise<void> {
    await this.goto(productUrl);
  }

  async getProductName(): Promise<string> {
    return (await this.productName.textContent())?.trim() || '';
  }

  async getProductPrice(): Promise<string> {
    return (await this.productPrice.textContent())?.trim() || '';
  }

  async selectSize(size: string): Promise<void> {
    const sizeOption = this.page.locator(`.swatch-attribute.size .swatch-option[aria-label="${size}"], .swatch-attribute.size .swatch-option[option-label="${size}"]`);
    await sizeOption.click();
    await expect(sizeOption).toHaveClass(/selected/);
  }

  async selectColor(color: string): Promise<void> {
    const colorOption = this.page.locator(`.swatch-attribute.color .swatch-option[aria-label="${color}"], .swatch-attribute.color .swatch-option[option-label="${color}"]`);
    await colorOption.click();
    await expect(colorOption).toHaveClass(/selected/);
  }

  async setQuantity(qty: number): Promise<void> {
    await this.quantityInput.clear();
    await this.quantityInput.fill(qty.toString());
  }

  async addToCart(options?: { size?: string; color?: string; qty?: number }): Promise<void> {
    if (options?.size) {
      await this.selectSize(options.size);
    }
    if (options?.color) {
      await this.selectColor(options.color);
    }
    if (options?.qty) {
      await this.setQuantity(options.qty);
    }
    await this.addToCartButton.click();
    await waitForMagentoLoad(this.page);
  }

  async verifyAddedToCartSuccess(): Promise<void> {
    await this.waitForSuccessMessage();
  }

  async verifyProductPageLoaded(): Promise<void> {
    await expect(this.productName).toBeVisible();
    await expect(this.productPrice).toBeVisible();
    await expect(this.addToCartButton).toBeVisible();
  }

  async verifyProductImages(): Promise<void> {
    await expect(this.productImage).toBeVisible();
  }

  async hasConfigurableOptions(): Promise<boolean> {
    const sizeCount = await this.sizeOptions.count();
    const colorCount = await this.colorOptions.count();
    return sizeCount > 0 || colorCount > 0;
  }

  async verifySizeOptionsAvailable(): Promise<void> {
    const count = await this.sizeOptions.count();
    expect(count).toBeGreaterThan(0);
  }

  async verifyColorOptionsAvailable(): Promise<void> {
    const count = await this.colorOptions.count();
    expect(count).toBeGreaterThan(0);
  }

  async verifyQuantityInput(): Promise<void> {
    await expect(this.quantityInput).toBeVisible();
    const value = await this.quantityInput.inputValue();
    expect(parseInt(value)).toBe(1);
  }

  async switchToReviewsTab(): Promise<void> {
    await this.reviewsTab.click();
    await expect(this.reviewForm).toBeVisible();
  }

  async getRelatedProductsCount(): Promise<number> {
    return await this.relatedProducts.count();
  }
}
