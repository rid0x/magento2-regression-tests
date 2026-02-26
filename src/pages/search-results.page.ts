import { Page, Locator, expect } from '@playwright/test';
import { CategoryPage } from './category.page';

export class SearchResultsPage extends CategoryPage {
  readonly searchTerm: Locator;
  readonly noResultsMessage: Locator;
  readonly searchNotice: Locator;
  readonly relatedSearchTerms: Locator;

  constructor(page: Page) {
    super(page);
    this.searchTerm = page.locator('.search.results .page-title span');
    this.noResultsMessage = page.locator('.message.notice');
    this.searchNotice = page.locator('.search.found');
    this.relatedSearchTerms = page.locator('.search.related');
  }

  async verifySearchResults(term: string): Promise<void> {
    await expect(this.page).toHaveURL(new RegExp(`.*q=${encodeURIComponent(term).replace(/%20/g, '\\+|%20')}.*`, 'i'));
    await this.verifyProductsAreDisplayed();
  }

  async verifyNoResults(): Promise<void> {
    await expect(this.noResultsMessage).toBeVisible();
  }

  async verifySearchTermDisplayed(term: string): Promise<void> {
    await expect(this.searchTerm).toContainText(term, { ignoreCase: true });
  }

  async getResultCount(): Promise<number> {
    return await this.getProductCount();
  }
}
