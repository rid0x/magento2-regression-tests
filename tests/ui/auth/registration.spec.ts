import { test, expect } from '../../../src/fixtures/test.fixtures';
import { TestDataFactory } from '../../../src/data/test-data.factory';

test.describe('Registration @smoke @regression', () => {
  test.beforeEach(async ({ registerPage }) => {
    await registerPage.open();
  });

  test('should display registration form correctly', async ({ registerPage }) => {
    await registerPage.verifyFormVisible();
  });

  test('should register new account with valid data @critical', async ({ registerPage }) => {
    const customer = TestDataFactory.createCustomer();
    await registerPage.register(customer);
    await registerPage.verifyRegistrationSuccess();
  });

  test('should register with newsletter subscription', async ({ registerPage }) => {
    const customer = TestDataFactory.createCustomer();
    await registerPage.registerWithNewsletter(customer);
    await registerPage.verifyRegistrationSuccess();
  });

  test('should show validation errors for empty form', async ({ registerPage }) => {
    await registerPage.createAccountButton.click();
    await registerPage.verifyRequiredFieldErrors();
  });

  test('should show error for existing email', async ({ registerPage }) => {
    const customer = TestDataFactory.createCustomer();

    // Register first time
    await registerPage.register(customer);
    await registerPage.verifyRegistrationSuccess();

    // Try again with same email
    await registerPage.open();
    await registerPage.register(customer);
    await registerPage.verifyRegistrationError();
  });

  test('should show error for password mismatch', async ({ registerPage }) => {
    const customer = TestDataFactory.createCustomer();
    await registerPage.firstnameInput.fill(customer.firstname);
    await registerPage.lastnameInput.fill(customer.lastname);
    await registerPage.emailInput.fill(customer.email);
    await registerPage.passwordInput.fill(customer.password);
    await registerPage.confirmPasswordInput.fill('DifferentPassword123!');
    await registerPage.createAccountButton.click();
    await expect(registerPage.confirmPasswordError).toBeVisible();
  });

  test('should show error for weak password', async ({ registerPage }) => {
    const customer = TestDataFactory.createCustomer({ password: '123' });
    await registerPage.firstnameInput.fill(customer.firstname);
    await registerPage.lastnameInput.fill(customer.lastname);
    await registerPage.emailInput.fill(customer.email);
    await registerPage.passwordInput.fill('123');
    await registerPage.confirmPasswordInput.fill('123');
    await registerPage.createAccountButton.click();
    await expect(registerPage.passwordError).toBeVisible();
  });

  test('should validate email format', async ({ registerPage }) => {
    await registerPage.emailInput.fill('invalid-email');
    await registerPage.firstnameInput.click(); // Trigger blur
    await expect(registerPage.emailError).toBeVisible();
  });

  test('should require minimum password length', async ({ registerPage }) => {
    await registerPage.passwordInput.fill('Ab1!');
    await registerPage.confirmPasswordInput.click(); // Trigger blur
    await expect(registerPage.passwordError).toBeVisible();
  });
});
