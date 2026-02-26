import { test, expect } from '../../../src/fixtures/test.fixtures';
import { ENV } from '../../../config/env.config';
import { LoginPage, AccountPage } from '../../../src/pages';
import { waitForMagentoLoad } from '../../../src/helpers/utils';

test.describe('Customer Account @regression', () => {
  // Login before each test in this suite
  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.open();
    await loginPage.login(ENV.TEST_USER_EMAIL, ENV.TEST_USER_PASSWORD);
    await loginPage.verifyLoginSuccess();
  });

  test('should display account dashboard @critical', async ({ page }) => {
    const accountPage = new AccountPage(page);
    await accountPage.open();
    await accountPage.verifyAccountPageLoaded();
  });

  test('should display sidebar navigation', async ({ page }) => {
    const accountPage = new AccountPage(page);
    await accountPage.open();
    await accountPage.verifySidebarNavigation();
  });

  test('should display contact information', async ({ page }) => {
    const accountPage = new AccountPage(page);
    await accountPage.open();
    await expect(accountPage.contactInfo).toContainText(ENV.TEST_USER_FIRSTNAME);
  });

  test('should navigate to My Orders', async ({ page }) => {
    const accountPage = new AccountPage(page);
    await accountPage.open();
    await accountPage.goToOrders();
    await expect(page).toHaveURL(/.*sales\/order.*/);
  });

  test('should navigate to Wishlist', async ({ page }) => {
    const accountPage = new AccountPage(page);
    await accountPage.open();
    await accountPage.goToWishlist();
    await expect(page).toHaveURL(/.*wishlist.*/);
  });

  test('should navigate to Address Book', async ({ page }) => {
    const accountPage = new AccountPage(page);
    await accountPage.open();
    await accountPage.goToAddressBook();
    await expect(page).toHaveURL(/.*address.*/);
  });

  test('should navigate to Account Information', async ({ page }) => {
    const accountPage = new AccountPage(page);
    await accountPage.open();
    await accountPage.goToAccountInfo();
    await expect(page).toHaveURL(/.*edit.*/);
  });

  test('should display account info edit form', async ({ page }) => {
    const accountPage = new AccountPage(page);
    await accountPage.open();
    await accountPage.goToAccountInfo();
    await expect(page.locator('#firstname')).toBeVisible();
    await expect(page.locator('#lastname')).toBeVisible();
  });
});
