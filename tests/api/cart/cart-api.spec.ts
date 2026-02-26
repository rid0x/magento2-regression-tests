import { test, expect } from '@playwright/test';
import { MagentoApiClient } from '../../../src/api/magento-api.client';
import { TestDataFactory } from '../../../src/data/test-data.factory';

test.describe('API: Cart Endpoints @api @regression', () => {
  let api: MagentoApiClient;

  test.beforeEach(async ({ request }) => {
    api = new MagentoApiClient(request);
  });

  test.describe('Guest Cart', () => {
    test('should create guest cart @smoke @critical', async () => {
      const cartId = await api.createGuestCart();
      expect(cartId).toBeTruthy();
      expect(typeof cartId).toBe('string');
    });

    test('should add simple product to guest cart @critical', async () => {
      const cartId = await api.createGuestCart();
      const item = await api.addItemToGuestCart(cartId, {
        sku: TestDataFactory.KNOWN_PRODUCTS.PUSH_IT_MESSENGER_BAG.sku,
        qty: 1,
      });
      expect(item.sku).toBe(TestDataFactory.KNOWN_PRODUCTS.PUSH_IT_MESSENGER_BAG.sku);
      expect(item.qty).toBe(1);
    });

    test('should add multiple items to guest cart', async () => {
      const cartId = await api.createGuestCart();

      await api.addItemToGuestCart(cartId, {
        sku: TestDataFactory.KNOWN_PRODUCTS.PUSH_IT_MESSENGER_BAG.sku,
        qty: 1,
      });
      await api.addItemToGuestCart(cartId, {
        sku: TestDataFactory.KNOWN_PRODUCTS.OVERNIGHT_DUFFLE.sku,
        qty: 2,
      });

      const items = await api.getGuestCartItems(cartId);
      expect(items.length).toBe(2);
    });

    test('should get guest cart items', async () => {
      const cartId = await api.createGuestCart();
      await api.addItemToGuestCart(cartId, {
        sku: TestDataFactory.KNOWN_PRODUCTS.DRIVEN_BACKPACK.sku,
        qty: 1,
      });

      const items = await api.getGuestCartItems(cartId);
      expect(items.length).toBe(1);
      expect(items[0].sku).toBe(TestDataFactory.KNOWN_PRODUCTS.DRIVEN_BACKPACK.sku);
    });

    test('should get guest cart totals @critical', async () => {
      const cartId = await api.createGuestCart();
      await api.addItemToGuestCart(cartId, {
        sku: TestDataFactory.KNOWN_PRODUCTS.PUSH_IT_MESSENGER_BAG.sku,
        qty: 2,
      });

      const totals = await api.getGuestCartTotals(cartId);
      expect(totals.grand_total).toBeGreaterThan(0);
      expect(totals.subtotal).toBeGreaterThan(0);
      expect(totals.items_qty).toBe(2);
    });

    test('should calculate correct totals for multiple items', async () => {
      const cartId = await api.createGuestCart();

      await api.addItemToGuestCart(cartId, {
        sku: TestDataFactory.KNOWN_PRODUCTS.PUSH_IT_MESSENGER_BAG.sku,
        qty: 1,
      });
      await api.addItemToGuestCart(cartId, {
        sku: TestDataFactory.KNOWN_PRODUCTS.DRIVEN_BACKPACK.sku,
        qty: 1,
      });

      const totals = await api.getGuestCartTotals(cartId);
      const expectedSubtotal =
        TestDataFactory.KNOWN_PRODUCTS.PUSH_IT_MESSENGER_BAG.price +
        TestDataFactory.KNOWN_PRODUCTS.DRIVEN_BACKPACK.price;
      expect(totals.subtotal).toBe(expectedSubtotal);
    });

    test('should estimate shipping methods', async () => {
      const cartId = await api.createGuestCart();
      await api.addItemToGuestCart(cartId, {
        sku: TestDataFactory.KNOWN_PRODUCTS.PUSH_IT_MESSENGER_BAG.sku,
        qty: 1,
      });

      const methods = await api.estimateGuestShipping(cartId, {
        countryId: 'US',
        postcode: '10001',
        region: 'New York',
        regionId: 43,
      });

      expect(methods.length).toBeGreaterThan(0);
      expect(methods[0]).toHaveProperty('carrier_code');
      expect(methods[0]).toHaveProperty('method_code');
      expect(methods[0]).toHaveProperty('amount');
    });
  });

  test.describe('Customer Cart', () => {
    test('should create customer cart', async () => {
      const customer = TestDataFactory.createCustomer();
      await api.createCustomer(customer);
      await api.getCustomerToken(customer.email, customer.password);

      const cartId = await api.createCustomerCart();
      expect(cartId).toBeGreaterThan(0);
    });

    test('should add item to customer cart', async () => {
      const customer = TestDataFactory.createCustomer();
      await api.createCustomer(customer);
      await api.getCustomerToken(customer.email, customer.password);
      await api.createCustomerCart();

      const item = await api.addItemToCustomerCart({
        sku: TestDataFactory.KNOWN_PRODUCTS.PUSH_IT_MESSENGER_BAG.sku,
        qty: 1,
      });
      expect(item.sku).toBe(TestDataFactory.KNOWN_PRODUCTS.PUSH_IT_MESSENGER_BAG.sku);
    });

    test('should get customer cart totals', async () => {
      const customer = TestDataFactory.createCustomer();
      await api.createCustomer(customer);
      await api.getCustomerToken(customer.email, customer.password);
      await api.createCustomerCart();

      await api.addItemToCustomerCart({
        sku: TestDataFactory.KNOWN_PRODUCTS.FUSION_BACKPACK.sku,
        qty: 1,
      });

      const totals = await api.getCustomerCartTotals();
      expect(totals.grand_total).toBeGreaterThan(0);
    });
  });

  test.describe('Full Checkout Flow via API', () => {
    test('should complete full guest checkout @critical', async () => {
      const address = TestDataFactory.createUSAddress();
      const email = `apitest.${Date.now()}@example.com`;

      const orderId = await api.completeGuestCheckoutViaApi(
        TestDataFactory.KNOWN_PRODUCTS.PUSH_IT_MESSENGER_BAG.sku,
        1,
        email,
        address
      );

      expect(orderId).toBeGreaterThan(0);
    });

    test('should complete checkout with multiple items', async () => {
      const cartId = await api.createGuestCart();
      const address = TestDataFactory.createUSAddress();

      // Add multiple items
      await api.addItemToGuestCart(cartId, {
        sku: TestDataFactory.KNOWN_PRODUCTS.PUSH_IT_MESSENGER_BAG.sku,
        qty: 1,
      });
      await api.addItemToGuestCart(cartId, {
        sku: TestDataFactory.KNOWN_PRODUCTS.OVERNIGHT_DUFFLE.sku,
        qty: 1,
      });

      // Estimate shipping
      await api.estimateGuestShipping(cartId, {
        countryId: address.countryId,
        postcode: address.postcode,
        regionId: address.regionId,
      });

      // Set shipping info
      await api.setGuestShippingInfo(cartId, {
        addressInformation: {
          shippingAddress: address,
          billingAddress: address,
          shippingCarrierCode: 'flatrate',
          shippingMethodCode: 'flatrate',
        },
      });

      // Place order
      const orderId = await api.placeGuestOrder(cartId, {
        paymentMethod: { method: 'checkmo' },
        billingAddress: address,
      });

      expect(orderId).toBeGreaterThan(0);
    });
  });
});
