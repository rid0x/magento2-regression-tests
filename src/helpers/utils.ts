import { Page, expect } from '@playwright/test';

/**
 * Wait for Magento's AJAX/RequireJS to finish loading
 */
export async function waitForMagentoLoad(page: Page): Promise<void> {
  // Wait for the loading mask to disappear
  await page.waitForLoadState('domcontentloaded');
  await page.waitForLoadState('networkidle').catch(() => {});

  // Wait for Magento loader overlay to disappear
  const loader = page.locator('.loading-mask');
  if (await loader.isVisible().catch(() => false)) {
    await loader.waitFor({ state: 'hidden', timeout: 15000 }).catch(() => {});
  }

  // Wait for RequireJS scripts
  await page.waitForFunction(() => {
    return !document.querySelector('.loading-mask[style*="display: block"]');
  }, { timeout: 10000 }).catch(() => {});
}

/**
 * Accept cookies if the banner appears
 */
export async function acceptCookies(page: Page): Promise<void> {
  const cookieBtn = page.locator('[data-action="accept-cookies"], .action.allow, #btn-cookie-allow');
  if (await cookieBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
    await cookieBtn.click();
  }
}

/**
 * Close any popup/modal overlays
 */
export async function closeModals(page: Page): Promise<void> {
  const closeBtn = page.locator('.modal-popup .action-close, .modals-overlay + .modal-popup .action-close');
  if (await closeBtn.first().isVisible({ timeout: 2000 }).catch(() => false)) {
    await closeBtn.first().click();
  }
}

/**
 * Get the mini-cart item count
 */
export async function getMiniCartCount(page: Page): Promise<number> {
  const counter = page.locator('.counter-number');
  await counter.waitFor({ state: 'visible', timeout: 10000 }).catch(() => {});
  const text = await counter.textContent().catch(() => '0');
  return parseInt(text?.trim() || '0');
}

/**
 * Verify success message is displayed
 */
export async function expectSuccessMessage(page: Page, message?: string): Promise<void> {
  const messageEl = page.locator('[data-ui-id="message-success"], .message-success');
  await expect(messageEl.first()).toBeVisible({ timeout: 15000 });
  if (message) {
    await expect(messageEl.first()).toContainText(message);
  }
}

/**
 * Verify error message is displayed
 */
export async function expectErrorMessage(page: Page, message?: string): Promise<void> {
  const messageEl = page.locator('[data-ui-id="message-error"], .message-error');
  await expect(messageEl.first()).toBeVisible({ timeout: 10000 });
  if (message) {
    await expect(messageEl.first()).toContainText(message);
  }
}

/**
 * Scroll to element and click (useful for Magento sticky headers)
 */
export async function scrollAndClick(page: Page, selector: string): Promise<void> {
  const element = page.locator(selector).first();
  await element.scrollIntoViewIfNeeded();
  await element.click();
}

/**
 * Generate unique email for test
 */
export function uniqueEmail(): string {
  return `test.${Date.now()}.${Math.random().toString(36).substring(7)}@example.com`;
}

/**
 * Retry action with backoff (for flaky Magento AJAX)
 */
export async function retryAction<T>(
  action: () => Promise<T>,
  maxRetries: number = 3,
  delayMs: number = 1000
): Promise<T> {
  let lastError: Error | undefined;
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await action();
    } catch (error) {
      lastError = error as Error;
      if (i < maxRetries - 1) {
        await new Promise((resolve) => setTimeout(resolve, delayMs * (i + 1)));
      }
    }
  }
  throw lastError;
}
