import { test as base, expect } from '@playwright/test';
import { HomePage, LoginPage, RegisterPage, ProductPage, CategoryPage, CartPage, CheckoutPage, SearchResultsPage, AccountPage } from '../pages';
import { MagentoApiClient } from '../api/magento-api.client';
import { ENV } from '../../config/env.config';

/**
 * Custom test fixtures extending Playwright's base
 */
type MagentoFixtures = {
  // Page Objects
  homePage: HomePage;
  loginPage: LoginPage;
  registerPage: RegisterPage;
  productPage: ProductPage;
  categoryPage: CategoryPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
  searchResultsPage: SearchResultsPage;
  accountPage: AccountPage;

  // API Client
  apiClient: MagentoApiClient;

  // Logged in user context
  loggedInPage: LoginPage;
};

export const test = base.extend<MagentoFixtures>({
  // ──── Page Object Fixtures ────

  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },

  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },

  registerPage: async ({ page }, use) => {
    await use(new RegisterPage(page));
  },

  productPage: async ({ page }, use) => {
    await use(new ProductPage(page));
  },

  categoryPage: async ({ page }, use) => {
    await use(new CategoryPage(page));
  },

  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },

  checkoutPage: async ({ page }, use) => {
    await use(new CheckoutPage(page));
  },

  searchResultsPage: async ({ page }, use) => {
    await use(new SearchResultsPage(page));
  },

  accountPage: async ({ page }, use) => {
    await use(new AccountPage(page));
  },

  // ──── API Client Fixture ────

  apiClient: async ({ request }, use) => {
    const client = new MagentoApiClient(request);
    await use(client);
  },

  // ──── Logged In User Fixture ────

  loggedInPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.open();
    await loginPage.login(ENV.TEST_USER_EMAIL, ENV.TEST_USER_PASSWORD);
    await use(loginPage);
  },
});

export { expect };
