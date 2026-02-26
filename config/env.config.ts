import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../.env') });

export const ENV = {
  BASE_URL: process.env.BASE_URL || 'https://demo-magento-2.auroracreation.com',
  API_BASE_URL: process.env.API_BASE_URL || 'https://demo-magento-2.auroracreation.com/rest/V1',

  ADMIN_USERNAME: process.env.ADMIN_USERNAME || 'demo_admin',
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || 'demo_admin123',

  TEST_USER_EMAIL: process.env.TEST_USER_EMAIL || 'test.automation@example.com',
  TEST_USER_PASSWORD: process.env.TEST_USER_PASSWORD || 'Test@12345!',
  TEST_USER_FIRSTNAME: process.env.TEST_USER_FIRSTNAME || 'Test',
  TEST_USER_LASTNAME: process.env.TEST_USER_LASTNAME || 'Automation',

  API_TIMEOUT: parseInt(process.env.API_TIMEOUT || '30000'),
  DEFAULT_TIMEOUT: parseInt(process.env.DEFAULT_TIMEOUT || '30000'),
  NAVIGATION_TIMEOUT: parseInt(process.env.NAVIGATION_TIMEOUT || '60000'),
  ACTION_TIMEOUT: parseInt(process.env.ACTION_TIMEOUT || '15000'),

  TEST_RETRIES: parseInt(process.env.TEST_RETRIES || '1'),
  CI_RETRIES: parseInt(process.env.CI_RETRIES || '2'),
  WORKERS: parseInt(process.env.WORKERS || '4'),
  CI_WORKERS: parseInt(process.env.CI_WORKERS || '2'),

  isCI: !!process.env.CI,
};

export const ROUTES = {
  HOME: '/',
  LOGIN: '/customer/account/login/',
  REGISTER: '/customer/account/create/',
  ACCOUNT: '/customer/account/',
  CART: '/checkout/cart/',
  CHECKOUT: '/checkout/',
  CHECKOUT_SUCCESS: '/checkout/onepage/success/',

  // Categories
  WOMEN: '/women.html',
  MEN: '/men.html',
  GEAR: '/gear.html',
  TRAINING: '/training.html',
  SALE: '/sale.html',
  WHATS_NEW: '/what-is-new.html',

  // Subcategories
  WOMEN_TOPS: '/women/tops-women.html',
  WOMEN_BOTTOMS: '/women/bottoms-women.html',
  MEN_TOPS: '/men/tops-men.html',
  MEN_BOTTOMS: '/men/bottoms-men.html',
  GEAR_BAGS: '/gear/bags.html',
  GEAR_FITNESS: '/gear/fitness-equipment.html',
  GEAR_WATCHES: '/gear/watches.html',

  // Search
  SEARCH: '/catalogsearch/result/',
  ADVANCED_SEARCH: '/catalogsearch/advanced/',

  // Wishlist
  WISHLIST: '/wishlist/',

  // Compare
  COMPARE: '/catalog/product_compare/',
};

export const API_ROUTES = {
  // Auth
  ADMIN_TOKEN: '/rest/V1/integration/admin/token',
  CUSTOMER_TOKEN: '/rest/V1/integration/customer/token',

  // Customers
  CUSTOMERS: '/rest/V1/customers',
  CUSTOMER_ME: '/rest/V1/customers/me',

  // Products
  PRODUCTS: '/rest/V1/products',
  PRODUCT_BY_SKU: (sku: string) => `/rest/V1/products/${sku}`,

  // Cart
  GUEST_CART: '/rest/V1/guest-carts',
  GUEST_CART_ITEMS: (cartId: string) => `/rest/V1/guest-carts/${cartId}/items`,
  GUEST_CART_TOTALS: (cartId: string) => `/rest/V1/guest-carts/${cartId}/totals`,
  GUEST_CART_SHIPPING: (cartId: string) => `/rest/V1/guest-carts/${cartId}/estimate-shipping-methods`,
  GUEST_CART_SHIPPING_INFO: (cartId: string) => `/rest/V1/guest-carts/${cartId}/shipping-information`,
  GUEST_CART_PAYMENT_INFO: (cartId: string) => `/rest/V1/guest-carts/${cartId}/payment-information`,

  CUSTOMER_CART: '/rest/V1/carts/mine',
  CUSTOMER_CART_ITEMS: '/rest/V1/carts/mine/items',
  CUSTOMER_CART_TOTALS: '/rest/V1/carts/mine/totals',
  CUSTOMER_CART_SHIPPING: '/rest/V1/carts/mine/estimate-shipping-methods',
  CUSTOMER_CART_SHIPPING_INFO: '/rest/V1/carts/mine/shipping-information',
  CUSTOMER_CART_PAYMENT_INFO: '/rest/V1/carts/mine/payment-information',

  // Search
  SEARCH: '/rest/V1/search',

  // Categories
  CATEGORIES: '/rest/V1/categories',

  // Orders
  ORDERS: '/rest/V1/orders',
};
