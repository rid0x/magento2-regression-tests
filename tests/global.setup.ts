import { test as setup } from '@playwright/test';
import { ENV } from '../config/env.config';
import { MagentoApiClient } from '../src/api/magento-api.client';
import { TestDataFactory } from '../src/data/test-data.factory';

/**
 * Global setup: ensure test user exists via API
 */
setup('create test user via API', async ({ request }) => {
  const api = new MagentoApiClient(request);

  try {
    // Try to get admin token first to verify API access
    await api.getAdminToken();

    // Try to create the test user (might already exist from previous run)
    const customer = TestDataFactory.createCustomer({
      email: ENV.TEST_USER_EMAIL,
      password: ENV.TEST_USER_PASSWORD,
      firstname: ENV.TEST_USER_FIRSTNAME,
      lastname: ENV.TEST_USER_LASTNAME,
    });

    await api.createCustomer(customer);
    console.log(`✅ Test user created: ${customer.email}`);
  } catch (error) {
    // User might already exist on demo store, that's fine
    console.log(`ℹ️  Test user setup skipped (may already exist): ${(error as Error).message}`);
  }
});
