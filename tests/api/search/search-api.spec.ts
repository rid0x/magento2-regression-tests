import { test, expect } from '@playwright/test';
import { MagentoApiClient } from '../../../src/api/magento-api.client';
import { TestDataFactory } from '../../../src/data/test-data.factory';

test.describe('API: Search & Categories @api @regression', () => {
  let api: MagentoApiClient;

  test.beforeEach(async ({ request }) => {
    api = new MagentoApiClient(request);
  });

  test.describe('Product Search API', () => {
    test('should search products by keyword @smoke', async () => {
      const results = await api.searchCatalog('tee');
      expect(results.total_count).toBeGreaterThan(0);
      expect(results.items.length).toBeGreaterThan(0);
    });

    test('should return product details in search results', async () => {
      const results = await api.searchCatalog('bag');
      expect(results.items.length).toBeGreaterThan(0);

      const firstItem = results.items[0];
      expect(firstItem).toHaveProperty('id');
      expect(firstItem).toHaveProperty('sku');
      expect(firstItem).toHaveProperty('name');
      expect(firstItem).toHaveProperty('price');
    });

    test('should return empty results for nonexistent term', async () => {
      const results = await api.searchCatalog('xyznonexistent999');
      expect(results.total_count).toBe(0);
    });

    for (const term of TestDataFactory.SEARCH_TERMS.WITH_RESULTS) {
      test(`should return results for search term: "${term}"`, async () => {
        const results = await api.searchCatalog(term);
        expect(results.total_count).toBeGreaterThan(0);
      });
    }
  });

  test.describe('Categories API', () => {
    test('should get category tree @smoke', async () => {
      const categories = await api.getCategories();
      expect(categories).toHaveProperty('id');
      expect(categories).toHaveProperty('children_data');
    });

    test('should include main categories in tree', async () => {
      const categories = await api.getCategories();
      const children = categories.children_data as Array<{ name: string }>;
      const names = children.map((c) => c.name);

      // Luma default categories
      expect(names.length).toBeGreaterThan(0);
    });
  });
});
