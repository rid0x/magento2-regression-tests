import { test, expect } from '@playwright/test';
import { MagentoApiClient } from '../../../src/api/magento-api.client';
import { TestDataFactory } from '../../../src/data/test-data.factory';

test.describe('API: Product Endpoints @api @regression', () => {
  let api: MagentoApiClient;

  test.beforeEach(async ({ request }) => {
    api = new MagentoApiClient(request);
  });

  test('should get product by SKU @smoke @critical', async () => {
    const product = await api.getProduct(TestDataFactory.KNOWN_PRODUCTS.PUSH_IT_MESSENGER_BAG.sku);
    expect(product.sku).toBe(TestDataFactory.KNOWN_PRODUCTS.PUSH_IT_MESSENGER_BAG.sku);
    expect(product.name).toBe(TestDataFactory.KNOWN_PRODUCTS.PUSH_IT_MESSENGER_BAG.name);
    expect(product.price).toBe(TestDataFactory.KNOWN_PRODUCTS.PUSH_IT_MESSENGER_BAG.price);
  });

  test('should get configurable product by SKU', async () => {
    const product = await api.getProduct(TestDataFactory.KNOWN_PRODUCTS.RADIANT_TEE.sku);
    expect(product.sku).toBe(TestDataFactory.KNOWN_PRODUCTS.RADIANT_TEE.sku);
    expect(product.type_id).toBe('configurable');
  });

  test('should search products by name @critical', async () => {
    const results = await api.searchProducts('tee');
    expect(results.total_count).toBeGreaterThan(0);
    expect(results.items.length).toBeGreaterThan(0);
  });

  test('should search products with pagination', async () => {
    const results = await api.searchProducts('', 5);
    expect(results.items.length).toBeLessThanOrEqual(5);
  });

  test('should return empty results for nonexistent product', async () => {
    const results = await api.searchProducts('xyznonexistent123456');
    expect(results.total_count).toBe(0);
  });

  test('should return product with all required fields', async () => {
    const product = await api.getProduct(TestDataFactory.KNOWN_PRODUCTS.FUSION_BACKPACK.sku);
    expect(product).toHaveProperty('id');
    expect(product).toHaveProperty('sku');
    expect(product).toHaveProperty('name');
    expect(product).toHaveProperty('price');
    expect(product).toHaveProperty('status');
    expect(product).toHaveProperty('type_id');
  });

  test('should return 404 for nonexistent SKU', async ({ request }) => {
    const token = await api.getAdminToken();
    const response = await request.get(`/products/NONEXISTENT_SKU_999`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(response.status()).toBe(404);
  });

  for (const [key, product] of Object.entries(TestDataFactory.KNOWN_PRODUCTS)) {
    test(`should get known product: ${product.name}`, async () => {
      const result = await api.getProduct(product.sku);
      expect(result.name).toBe(product.name);
    });
  }
});
