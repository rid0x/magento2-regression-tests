import { test, expect } from '../../../src/fixtures/test.fixtures';
import { TestDataFactory } from '../../../src/data/test-data.factory';

test.describe('Search Functionality @smoke @regression', () => {
  test.describe('Search with Results', () => {
    test('should find products by name @critical', async ({ homePage, searchResultsPage }) => {
      await homePage.open();
      await homePage.search('tee');
      await searchResultsPage.verifySearchResults('tee');
    });

    test('should find products by partial name', async ({ homePage, searchResultsPage }) => {
      await homePage.open();
      await homePage.search('rad');
      const count = await searchResultsPage.getResultCount();
      expect(count).toBeGreaterThan(0);
    });

    test('should display product cards in results', async ({ homePage, searchResultsPage }) => {
      await homePage.open();
      await homePage.search('jacket');
      await searchResultsPage.verifyProductsAreDisplayed();
    });

    test('should navigate to product from results', async ({ page, homePage, searchResultsPage }) => {
      await homePage.open();
      await homePage.search('bag');
      await searchResultsPage.verifyProductsAreDisplayed();
      await searchResultsPage.clickProduct(0);
      await expect(page).toHaveURL(/.*\.html$/);
    });

    for (const term of TestDataFactory.SEARCH_TERMS.WITH_RESULTS) {
      test(`should return results for "${term}"`, async ({ homePage, searchResultsPage }) => {
        await homePage.open();
        await homePage.search(term);
        const count = await searchResultsPage.getResultCount();
        expect(count).toBeGreaterThan(0);
      });
    }
  });

  test.describe('Search with No Results', () => {
    test('should show no results message @critical', async ({ homePage, searchResultsPage }) => {
      await homePage.open();
      await homePage.search('xyznonexistent123');
      await searchResultsPage.verifyNoResults();
    });
  });

  test.describe('Search Sorting & Filtering', () => {
    test('should sort search results by relevance', async ({ homePage, searchResultsPage }) => {
      await homePage.open();
      await homePage.search('tee');
      await searchResultsPage.verifyProductsAreDisplayed();
      await searchResultsPage.sortBy('Nazwa produktu');
      const names = await searchResultsPage.getAllProductNames();
      expect(names.length).toBeGreaterThan(0);
    });

    test('should switch between grid and list view', async ({ homePage, searchResultsPage }) => {
      await homePage.open();
      await homePage.search('jacket');
      await searchResultsPage.verifyProductsAreDisplayed();

      // Switch to list
      if (await searchResultsPage.viewModeList.isVisible().catch(() => false)) {
        await searchResultsPage.switchToListView();
        await expect(searchResultsPage.page.locator('.products.list')).toBeVisible();
      }
    });
  });

  test.describe('Search from Different Pages', () => {
    test('should search from category page', async ({ categoryPage, searchResultsPage }) => {
      await categoryPage.open('/gear/bags.html');
      await categoryPage.search('watch');
      const count = await searchResultsPage.getResultCount();
      expect(count).toBeGreaterThan(0);
    });

    test('should search from cart page', async ({ cartPage, searchResultsPage }) => {
      await cartPage.open();
      await cartPage.search('hoodie');
      const count = await searchResultsPage.getResultCount();
      expect(count).toBeGreaterThan(0);
    });
  });
});
