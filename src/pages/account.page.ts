import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './base.page';
import { waitForMagentoLoad } from '../helpers/utils';

export class AccountPage extends BasePage {
  readonly welcomeMessage: Locator;
  readonly accountInfo: Locator;
  readonly contactInfo: Locator;

  // Sidebar navigation
  readonly sidebarNav: Locator;
  readonly myAccountLink: Locator;
  readonly myOrdersLink: Locator;
  readonly myWishlistLink: Locator;
  readonly addressBookLink: Locator;
  readonly accountInfoLink: Locator;
  readonly newsletterLink: Locator;

  // Orders
  readonly ordersTable: Locator;
  readonly orderRows: Locator;
  readonly noOrdersMessage: Locator;

  // Address
  readonly defaultBillingAddress: Locator;
  readonly defaultShippingAddress: Locator;
  readonly addNewAddressButton: Locator;

  constructor(page: Page) {
    super(page);
    this.welcomeMessage = page.locator('.block-dashboard-info .box-content p, .welcome .logged-in');
    this.accountInfo = page.locator('.block-dashboard-info');
    this.contactInfo = page.locator('.box-information .box-content');

    this.sidebarNav = page.locator('.nav.items, .account-nav');
    this.myAccountLink = page.locator('.nav.items a[href*="customer/account"]').first();
    this.myOrdersLink = page.locator('.nav.items a[href*="sales/order"]');
    this.myWishlistLink = page.locator('.nav.items a[href*="wishlist"]');
    this.addressBookLink = page.locator('.nav.items a[href*="address"]');
    this.accountInfoLink = page.locator('.nav.items a[href*="account/edit"]');
    this.newsletterLink = page.locator('.nav.items a[href*="newsletter"]');

    this.ordersTable = page.locator('.table-order-items, #my-orders-table');
    this.orderRows = page.locator('.table-order-items tbody tr, #my-orders-table tbody tr');
    this.noOrdersMessage = page.locator('.message.info.empty');

    this.defaultBillingAddress = page.locator('.box-billing-address .box-content');
    this.defaultShippingAddress = page.locator('.box-shipping-address .box-content');
    this.addNewAddressButton = page.locator('button[title="Add New Address"], a.action.primary[href*="address/new"]');
  }

  async open(): Promise<void> {
    await this.goto('/customer/account/');
  }

  async verifyAccountPageLoaded(): Promise<void> {
    await expect(this.accountInfo).toBeVisible({ timeout: 15000 });
  }

  async verifyWelcomeMessage(name: string): Promise<void> {
    await expect(this.contactInfo).toContainText(name);
  }

  async goToOrders(): Promise<void> {
    await this.myOrdersLink.click();
    await waitForMagentoLoad(this.page);
  }

  async goToWishlist(): Promise<void> {
    await this.myWishlistLink.click();
    await waitForMagentoLoad(this.page);
  }

  async goToAddressBook(): Promise<void> {
    await this.addressBookLink.click();
    await waitForMagentoLoad(this.page);
  }

  async goToAccountInfo(): Promise<void> {
    await this.accountInfoLink.click();
    await waitForMagentoLoad(this.page);
  }

  async getOrderCount(): Promise<number> {
    if (await this.noOrdersMessage.isVisible().catch(() => false)) {
      return 0;
    }
    return await this.orderRows.count();
  }

  async verifySidebarNavigation(): Promise<void> {
    await expect(this.sidebarNav).toBeVisible();
    await expect(this.myOrdersLink).toBeVisible();
    await expect(this.myWishlistLink).toBeVisible();
    await expect(this.addressBookLink).toBeVisible();
  }
}
