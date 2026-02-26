import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './base.page';
import { waitForMagentoLoad } from '../helpers/utils';

export class LoginPage extends BasePage {
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly signInButton: Locator;
  readonly forgotPasswordLink: Locator;
  readonly createAccountLink: Locator;
  readonly emailError: Locator;
  readonly passwordError: Locator;

  constructor(page: Page) {
    super(page);
    this.emailInput = page.locator('#email');
    this.passwordInput = page.locator('#pass, input[name="login[password]"]');
    this.signInButton = page.locator('#send2, button.action.login');
    this.forgotPasswordLink = page.locator('a.action.remind');
    this.createAccountLink = page.locator('a.action.create');
    this.emailError = page.locator('#email-error');
    this.passwordError = page.locator('#pass-error');
  }

  async open(): Promise<void> {
    await this.goto('/customer/account/login/');
  }

  async login(email: string, password: string): Promise<void> {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.signInButton.click();
    await waitForMagentoLoad(this.page);
  }

  async verifyLoginFormVisible(): Promise<void> {
    await expect(this.emailInput).toBeVisible();
    await expect(this.passwordInput).toBeVisible();
    await expect(this.signInButton).toBeVisible();
  }

  async verifyLoginSuccess(): Promise<void> {
    await expect(this.page).not.toHaveURL(/.*login.*/);
    await expect(this.accountMenu).toBeVisible({ timeout: 15000 });
  }

  async verifyLoginError(): Promise<void> {
    await this.waitForErrorMessage();
  }

  async verifyEmailValidationError(): Promise<void> {
    await expect(this.emailError).toBeVisible();
  }

  async verifyPasswordValidationError(): Promise<void> {
    await expect(this.passwordError).toBeVisible();
  }

  async clickForgotPassword(): Promise<void> {
    await this.forgotPasswordLink.click();
    await waitForMagentoLoad(this.page);
  }

  async clickCreateAccount(): Promise<void> {
    await this.createAccountLink.click();
    await waitForMagentoLoad(this.page);
  }
}
