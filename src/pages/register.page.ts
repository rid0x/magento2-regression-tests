import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './base.page';
import { waitForMagentoLoad } from '../helpers/utils';
import { CustomerData } from '../types';

export class RegisterPage extends BasePage {
  readonly firstnameInput: Locator;
  readonly lastnameInput: Locator;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly confirmPasswordInput: Locator;
  readonly createAccountButton: Locator;
  readonly newsletterCheckbox: Locator;

  // Validation errors
  readonly firstnameError: Locator;
  readonly lastnameError: Locator;
  readonly emailError: Locator;
  readonly passwordError: Locator;
  readonly confirmPasswordError: Locator;

  constructor(page: Page) {
    super(page);
    this.firstnameInput = page.locator('#firstname');
    this.lastnameInput = page.locator('#lastname');
    this.emailInput = page.locator('#email_address');
    this.passwordInput = page.locator('#password');
    this.confirmPasswordInput = page.locator('#password-confirmation');
    this.createAccountButton = page.locator('button.action.submit[title="Utwórz konto"], button.action.submit');
    this.newsletterCheckbox = page.locator('#is_subscribed');

    this.firstnameError = page.locator('#firstname-error');
    this.lastnameError = page.locator('#lastname-error');
    this.emailError = page.locator('#email_address-error');
    this.passwordError = page.locator('#password-error');
    this.confirmPasswordError = page.locator('#password-confirmation-error');
  }

  async open(): Promise<void> {
    await this.goto('/customer/account/create/');
  }

  async register(customer: CustomerData): Promise<void> {
    await this.firstnameInput.fill(customer.firstname);
    await this.lastnameInput.fill(customer.lastname);
    await this.emailInput.fill(customer.email);
    await this.passwordInput.fill(customer.password);
    await this.confirmPasswordInput.fill(customer.password);
    await this.createAccountButton.click();
    await waitForMagentoLoad(this.page);
  }

  async registerWithNewsletter(customer: CustomerData): Promise<void> {
    await this.newsletterCheckbox.check();
    await this.register(customer);
  }

  async verifyFormVisible(): Promise<void> {
    await expect(this.firstnameInput).toBeVisible();
    await expect(this.lastnameInput).toBeVisible();
    await expect(this.emailInput).toBeVisible();
    await expect(this.passwordInput).toBeVisible();
    await expect(this.confirmPasswordInput).toBeVisible();
    await expect(this.createAccountButton).toBeVisible();
  }

  async verifyRegistrationSuccess(): Promise<void> {
    await this.waitForSuccessMessage();
    await expect(this.page).toHaveURL(/.*customer\/account\//);
  }

  async verifyRegistrationError(errorText?: string): Promise<void> {
    await this.waitForErrorMessage(errorText);
  }

  async verifyRequiredFieldErrors(): Promise<void> {
    await expect(this.firstnameError).toBeVisible();
    await expect(this.lastnameError).toBeVisible();
    await expect(this.emailError).toBeVisible();
    await expect(this.passwordError).toBeVisible();
    await expect(this.confirmPasswordError).toBeVisible();
  }

  async fillPasswordAndVerifyStrength(password: string, expectedStrength: string): Promise<void> {
    await this.passwordInput.fill(password);
    const strengthMeter = this.page.locator('#password-strength-meter-label');
    await expect(strengthMeter).toContainText(expectedStrength);
  }
}
