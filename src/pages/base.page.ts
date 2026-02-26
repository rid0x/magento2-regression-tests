import { Page, Locator, expect } from '@playwright/test';
import { waitForMagentoLoad, acceptCookies } from '../helpers/utils';

export abstract class BasePage {
  readonly page: Page;

  // ──── Common Header Elements ────
  readonly logo: Locator;
  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly miniCartIcon: Locator;
  readonly miniCartCounter: Locator;
  readonly accountMenu: Locator;
  readonly loginLink: Locator;
  readonly registerLink: Locator;
  readonly logoutLink: Locator;

  // ──── Navigation ────
  readonly navMenu: Locator;

  // ──── Messages ────
  readonly successMessage: Locator;
  readonly errorMessage: Locator;
  readonly warningMessage: Locator;

  // ──── Loader ────
  readonly loadingMask: Locator;

  constructor(page: Page) {
    this.page = page;

    // Header
    this.logo = page.locator('.logo img, .logo');
    this.searchInput = page.locator('#search');
    this.searchButton = page.locator('.action.search[type="submit"], button.action.search');
    this.miniCartIcon = page.locator('.action.showcart');
    this.miniCartCounter = page.locator('.counter-number');
    this.accountMenu = page.locator('.customer-welcome .action.switch, button.action.switch');
    this.loginLink = page.locator('a[href*="customer/account/login"]').first();
    this.registerLink = page.locator('a[href*="customer/account/create"]').first();
    this.logoutLink = page.locator('a[href*="customer/account/logout"]');

    // Navigation
    this.navMenu = page.locator('#store\\.menu, .nav-sections');

    // Messages
    this.successMessage = page.locator('[data-ui-id="message-success"], .message-success').first();
    this.errorMessage = page.locator('[data-ui-id="message-error"], .message-error').first();
    this.warningMessage = page.locator('.message-warning').first();

    // Loader
    this.loadingMask = page.locator('.loading-mask');
  }

  /**
   * Navigate and wait for Magento to fully load
   */
  async goto(path: string): Promise<void> {
    await this.page.goto(path, { waitUntil: 'domcontentloaded' });
    await waitForMagentoLoad(this.page);
    await acceptCookies(this.page);
  }

  /**
   * Search for a term
   */
  async search(term: string): Promise<void> {
    await this.searchInput.fill(term);
    await this.searchInput.press('Enter');
    await waitForMagentoLoad(this.page);
  }

  /**
   * Get mini-cart count
   */
  async getCartCount(): Promise<number> {
    try {
      await this.miniCartCounter.waitFor({ state: 'visible', timeout: 5000 });
      const text = await this.miniCartCounter.textContent();
      return parseInt(text?.trim() || '0');
    } catch {
      return 0;
    }
  }

  /**
   * Open mini-cart
   */
  async openMiniCart(): Promise<void> {
    await this.miniCartIcon.click();
    await this.page.locator('.block-minicart').waitFor({ state: 'visible', timeout: 10000 });
  }

  /**
   * Navigate to category via top menu
   */
  async navigateToCategory(categoryPath: string[]): Promise<void> {
    for (let i = 0; i < categoryPath.length; i++) {
      const menuItem = this.page.locator(`#store\\.menu a, .nav-sections a`).filter({ hasText: categoryPath[i] });
      if (i === categoryPath.length - 1) {
        await menuItem.first().click();
      } else {
        await menuItem.first().hover();
      }
    }
    await waitForMagentoLoad(this.page);
  }

  /**
   * Go to login page
   */
  async goToLogin(): Promise<void> {
    await this.loginLink.click();
    await waitForMagentoLoad(this.page);
  }

  /**
   * Go to registration page
   */
  async goToRegister(): Promise<void> {
    await this.registerLink.click();
    await waitForMagentoLoad(this.page);
  }

  /**
   * Logout (when logged in)
   */
  async logout(): Promise<void> {
    await this.accountMenu.click();
    await this.logoutLink.click();
    await waitForMagentoLoad(this.page);
  }

  /**
   * Check if user is logged in
   */
  async isLoggedIn(): Promise<boolean> {
    try {
      await this.accountMenu.waitFor({ state: 'visible', timeout: 5000 });
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Wait for success message
   */
  async waitForSuccessMessage(text?: string): Promise<void> {
    await expect(this.successMessage).toBeVisible({ timeout: 15000 });
    if (text) {
      await expect(this.successMessage).toContainText(text);
    }
  }

  /**
   * Wait for error message
   */
  async waitForErrorMessage(text?: string): Promise<void> {
    await expect(this.errorMessage).toBeVisible({ timeout: 10000 });
    if (text) {
      await expect(this.errorMessage).toContainText(text);
    }
  }

  /**
   * Get current page title
   */
  async getPageTitle(): Promise<string> {
    return await this.page.locator('.page-title span, h1.page-title').first().textContent() || '';
  }

  /**
   * Verify breadcrumb
   */
  async verifyBreadcrumb(items: string[]): Promise<void> {
    for (const item of items) {
      await expect(this.page.locator('.breadcrumbs')).toContainText(item);
    }
  }
}
