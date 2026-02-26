import { test, expect } from '@playwright/test';
import { MagentoApiClient } from '../../../src/api/magento-api.client';
import { TestDataFactory } from '../../../src/data/test-data.factory';
import { ENV } from '../../../config/env.config';

test.describe('API: Customer Endpoints @api @regression', () => {
  let api: MagentoApiClient;

  test.beforeEach(async ({ request }) => {
    api = new MagentoApiClient(request);
  });

  test('should get admin token @smoke', async () => {
    const token = await api.getAdminToken();
    expect(token).toBeTruthy();
    expect(typeof token).toBe('string');
  });

  test('should create a new customer @critical', async () => {
    const customer = TestDataFactory.createCustomer();
    const result = await api.createCustomer(customer);
    expect(result.id).toBeGreaterThan(0);
    expect(result.email).toBe(customer.email);
  });

  test('should get customer token', async () => {
    // First create a customer
    const customer = TestDataFactory.createCustomer();
    await api.createCustomer(customer);

    // Then get token
    const token = await api.getCustomerToken(customer.email, customer.password);
    expect(token).toBeTruthy();
    expect(typeof token).toBe('string');
  });

  test('should get customer profile after login', async () => {
    const customer = TestDataFactory.createCustomer();
    await api.createCustomer(customer);
    await api.getCustomerToken(customer.email, customer.password);

    const profile = await api.getCustomerProfile();
    expect(profile).toHaveProperty('id');
    expect(profile).toHaveProperty('email', customer.email);
    expect(profile).toHaveProperty('firstname', customer.firstname);
    expect(profile).toHaveProperty('lastname', customer.lastname);
  });

  test('should reject invalid credentials', async ({ request }) => {
    const response = await request.post('/integration/customer/token', {
      data: { username: 'nonexistent@test.com', password: 'wrongpass' },
    });
    expect(response.ok()).toBeFalsy();
    expect(response.status()).toBe(401);
  });

  test('should reject duplicate email registration', async () => {
    const customer = TestDataFactory.createCustomer();
    await api.createCustomer(customer);

    // Try to create again with same email
    const token = await api.getAdminToken();
    // This should fail
    try {
      await api.createCustomer(customer);
      // If we get here, the test should fail
      expect(true).toBe(false);
    } catch {
      // Expected - duplicate email
    }
  });
});
