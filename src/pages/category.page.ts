import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './base.page';
import { waitForMagentoLoad } from '../helpers/utils';

export class CategoryPage extends BasePage {
  readonly pageTitle: Locator;
  readonly productList: Locator;
  readonly productItems: Locator;
  readonly productNames: Locator;
  readonly productPrices: Locator;

  // Toolbar
  readonly sortBySelect: Locator;
  readonly sortDirection: Locator;
  readonly viewModeGrid: Locator;
  readonly viewModeList: Locator;
  readonly showPerPage: Locator;
  readonly toolbar: Locator;

  // Filters (Layered Navigation)
  readonly filterSidebar: Locator;
  readonly activeFilters: Locator;
  readonly clearAllFilters: Locator;

  // Pagination
  readonly pagination: Locator;
  readonly nextPage: Locator;
  readonly prevPage: Locator;

  constructor(page: Page) {
    super(page);
    this.pageTitle = page.locator('.page-title span, #page-title-heading').first();
    this.productList = page.locator('.products.wrapper');
    this.productItems = page.locator('.product-item');
    this.productNames = page.locator('.product-item-name a');
    this.productPrices = page.locator('.product-item .price-wrapper .price');

    this.sortBySelect = page.locator('.toolbar-sorter .sorter-options').first();
    this.sortDirection = page.locator('.toolbar-sorter .sorter-action').first();
    this.viewModeGrid = page.locator('.modes-mode.mode-grid');
    this.viewModeList = page.locator('.modes-mode.mode-list');
    this.showPerPage = page.locator('.toolbar-amount .limiter-options').first();
    this.toolbar = page.locator('.toolbar.toolbar-products').first();

    this.filterSidebar = page.locator('.sidebar-main .filter-content, #layered-filter-block');
    this.activeFilters = page.locator('.filter-current .items .item');
    this.clearAllFilters = page.locator('.filter-current .action.clear');

    this.pagination = page.locator('.pages');
    this.nextPage = page.locator('.pages .action.next');
    this.prevPage = page.locator('.pages .action.previous');
  }

  async open(categoryUrl: string): Promise<void> {
    await this.goto(categoryUrl);
  }

  async getProductCount(): Promise<number> {
    return await this.productItems.count();
  }

  async verifyProductsAreDisplayed(): Promise<void> {
    await expect(this.productItems.first()).toBeVisible({ timeout: 15000 });
    const count = await this.getProductCount();
    expect(count).toBeGreaterThan(0);
  }

  async clickProduct(index: number = 0): Promise<void> {
    await this.productNames.nth(index).click();
    await waitForMagentoLoad(this.page);
  }

  async clickProductByName(name: string): Promise<void> {
    await this.page.locator('.product-item-name a').filter({ hasText: name }).first().click();
    await waitForMagentoLoad(this.page);
  }

  async sortBy(option: string): Promise<void> {
    await this.sortBySelect.selectOption({ label: option });
    await waitForMagentoLoad(this.page);
  }

  async toggleSortDirection(): Promise<void> {
    await this.sortDirection.click();
    await waitForMagentoLoad(this.page);
  }

  async switchToListView(): Promise<void> {
    await this.viewModeList.click();
    await waitForMagentoLoad(this.page);
  }

  async switchToGridView(): Promise<void> {
    await this.viewModeGrid.click();
    await waitForMagentoLoad(this.page);
  }

  async applyFilter(filterName: string, optionText: string): Promise<void> {
    const filterBlock = this.page.locator('.filter-options-item').filter({ hasText: filterName });
    await filterBlock.locator('.filter-options-title').click();
    await filterBlock.locator('.filter-options-content a, .filter-options-content .item a').filter({ hasText: optionText }).first().click();
    await waitForMagentoLoad(this.page);
  }

  async getActiveFiltersCount(): Promise<number> {
    return await this.activeFilters.count();
  }

  async clearFilters(): Promise<void> {
    if (await this.clearAllFilters.isVisible().catch(() => false)) {
      await this.clearAllFilters.click();
      await waitForMagentoLoad(this.page);
    }
  }

  async goToNextPage(): Promise<void> {
    await this.nextPage.click();
    await waitForMagentoLoad(this.page);
  }

  async hasPagination(): Promise<boolean> {
    return await this.pagination.isVisible().catch(() => false);
  }

  async addProductToCartFromListing(index: number = 0): Promise<void> {
    const product = this.productItems.nth(index);
    await product.hover();
    await product.locator('button.action.tocart').click();
    await waitForMagentoLoad(this.page);
  }

  async getAllProductNames(): Promise<string[]> {
    const names: string[] = [];
    const count = await this.productNames.count();
    for (let i = 0; i < count; i++) {
      const name = await this.productNames.nth(i).textContent();
      if (name) names.push(name.trim());
    }
    return names;
  }
}
