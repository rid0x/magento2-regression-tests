import { test, expect } from '../../../src/fixtures/test.fixtures';
import { ENV } from '../../../config/env.config';
import { TestDataFactory } from '../../../src/data/test-data.factory';

test.describe('Login @smoke @regression', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.open();
  });

  test('should display login form correctly', async ({ loginPage }) => {
    await loginPage.verifyLoginFormVisible();
    await expect(loginPage.forgotPasswordLink).toBeVisible();
    await expect(loginPage.createAccountLink).toBeVisible();
  });

  test('should login with valid credentials @critical', async ({ loginPage }) => {
    await loginPage.login(ENV.TEST_USER_EMAIL, ENV.TEST_USER_PASSWORD);
    await loginPage.verifyLoginSuccess();
  });

  test('should show error with invalid email', async ({ loginPage }) => {
    await loginPage.login('invalid@email.com', 'wrongpassword123');
    await loginPage.verifyLoginError();
  });

  test('should show error with invalid password', async ({ loginPage }) => {
    await loginPage.login(ENV.TEST_USER_EMAIL, 'WrongPassword123!');
    await loginPage.verifyLoginError();
  });

  test('should show validation error for empty email', async ({ loginPage }) => {
    await loginPage.passwordInput.fill('somepassword');
    await loginPage.signInButton.click();
    await loginPage.verifyEmailValidationError();
  });

  test('should show validation error for empty password', async ({ loginPage }) => {
    await loginPage.emailInput.fill('test@test.com');
    await loginPage.signInButton.click();
    await loginPage.verifyPasswordValidationError();
  });

  test('should show validation errors for empty form submission', async ({ loginPage }) => {
    await loginPage.signInButton.click();
    await loginPage.verifyEmailValidationError();
    await loginPage.verifyPasswordValidationError();
  });

  test('should show validation for invalid email format', async ({ loginPage }) => {
    await loginPage.emailInput.fill('notanemail');
    await loginPage.passwordInput.fill('somepassword');
    await loginPage.signInButton.click();
    await loginPage.verifyEmailValidationError();
  });

  test('should navigate to forgot password page', async ({ loginPage }) => {
    await loginPage.clickForgotPassword();
    await expect(loginPage.page).toHaveURL(/.*forgotpassword.*/);
  });

  test('should navigate to create account page', async ({ loginPage }) => {
    await loginPage.clickCreateAccount();
    await expect(loginPage.page).toHaveURL(/.*create.*/);
  });

  test('should redirect to account page after successful login', async ({ loginPage }) => {
    await loginPage.login(ENV.TEST_USER_EMAIL, ENV.TEST_USER_PASSWORD);
    await expect(loginPage.page).toHaveURL(/.*customer\/account.*/);
  });
});

test.describe('Logout @regression', () => {
  test('should logout successfully', async ({ loginPage }) => {
    await loginPage.open();
    await loginPage.login(ENV.TEST_USER_EMAIL, ENV.TEST_USER_PASSWORD);
    await loginPage.verifyLoginSuccess();
    await loginPage.logout();
    // After logout, user should see login link again
    await expect(loginPage.loginLink).toBeVisible({ timeout: 15000 });
  });
});
