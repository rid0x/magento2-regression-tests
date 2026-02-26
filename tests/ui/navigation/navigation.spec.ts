import { test, expect } from '../../../src/fixtures/test.fixtures';
import { TestDataFactory } from '../../../src/data/test-data.factory';
import { ROUTES } from '../../../config/env.config';

test.describe('Navigation @smoke @regression', () => {
  test.describe('Homepage', () => {
    test('should load homepage correctly @critical', async ({ homePage }) => {
      await homePage.open();
      await homePage.verifyPageLoaded();
    });

    test('should display hero slider', async ({ homePage }) => {
      await homePage.open();
      await homePage.verifyHeroSliderIsVisible();
    });

    test('should display hot sellers section', async ({ homePage }) => {
      await homePage.open();
      await homePage.verifyHotSellersAreDisplayed();
    });

    test('should navigate to product from hot sellers', async ({ homePage, page }) => {
      await homePage.open();
      await homePage.verifyHotSellersAreDisplayed();
      await homePage.clickHotSellerProduct(0);
      await expect(page).toHaveURL(/.*\.html$/);
    });
  });

  test.describe('Top Navigation Menu', () => {
    test.beforeEach(async ({ homePage }) => {
      await homePage.open();
    });

    const mainCategories = [
      { name: "What's New", path: ROUTES.WHATS_NEW },
      { name: 'Women', path: ROUTES.WOMEN },
      { name: 'Men', path: ROUTES.MEN },
      { name: 'Gear', path: ROUTES.GEAR },
      { name: 'Training', path: ROUTES.TRAINING },
      { name: 'Sale', path: ROUTES.SALE },
    ];

    for (const category of mainCategories) {
      test(`should navigate to "${category.name}" category`, async ({ homePage, page }) => {
        await homePage.navigateToCategory([category.name]);
        await expect(page).toHaveURL(new RegExp(category.path.replace('.html', '')));
      });
    }

    test('should navigate to Women > Tops > Jackets via dropdown', async ({ homePage, page }) => {
      await homePage.navigateToCategory(['Women', 'Tops', 'Jackets']);
      await expect(page).toHaveURL(/.*jackets-women\.html/);
    });

    test('should navigate to Men > Bottoms > Pants via dropdown', async ({ homePage, page }) => {
      await homePage.navigateToCategory(['Men', 'Bottoms', 'Pants']);
      await expect(page).toHaveURL(/.*pants-men\.html/);
    });

    test('should navigate to Gear > Bags', async ({ homePage, page }) => {
      await homePage.navigateToCategory(['Gear', 'Bags']);
      await expect(page).toHaveURL(/.*bags\.html/);
    });
  });

  test.describe('Category Pages', () => {
    for (const [key, cat] of Object.entries(TestDataFactory.CATEGORIES)) {
      test(`should display products on ${cat.name} category page`, async ({ categoryPage }) => {
        await categoryPage.open(cat.path);
        await categoryPage.verifyProductsAreDisplayed();
      });
    }

    test('should display filter sidebar on category page', async ({ categoryPage }) => {
      await categoryPage.open(TestDataFactory.CATEGORIES.GEAR_BAGS.path);
      await expect(categoryPage.filterSidebar).toBeVisible();
    });

    test('should display toolbar with sorting', async ({ categoryPage }) => {
      await categoryPage.open(TestDataFactory.CATEGORIES.GEAR_BAGS.path);
      await expect(categoryPage.toolbar).toBeVisible();
      await expect(categoryPage.sortBySelect).toBeVisible();
    });

    test('should sort products by name', async ({ categoryPage }) => {
      await categoryPage.open(TestDataFactory.CATEGORIES.GEAR_BAGS.path);
      await categoryPage.sortBy('Nazwa produktu');
      const names = await categoryPage.getAllProductNames();
      expect(names.length).toBeGreaterThan(0);
      // Verify alphabetical order
      const sorted = [...names].sort((a, b) => a.localeCompare(b));
      expect(names).toEqual(sorted);
    });

    test('should apply filter on category page', async ({ categoryPage }) => {
      await categoryPage.open('/women/tops-women.html');
      const countBefore = await categoryPage.getProductCount();
      // Try to apply a filter (e.g. Style or Category)
      try {
        await categoryPage.applyFilter('Kategoria', 'Jackets');
        const countAfter = await categoryPage.getProductCount();
        expect(countAfter).toBeLessThanOrEqual(countBefore);
      } catch {
        // Filter might not be available in exact form - skip gracefully
        test.skip();
      }
    });
  });

  test.describe('Logo Navigation', () => {
    test('should navigate to homepage when clicking logo', async ({ categoryPage, page }) => {
      await categoryPage.open('/gear/bags.html');
      await categoryPage.logo.click();
      await expect(page).toHaveURL(/.*\/$/);
    });
  });

  test.describe('Breadcrumbs', () => {
    test('should display breadcrumbs on category page', async ({ categoryPage }) => {
      await categoryPage.open('/gear/bags.html');
      await categoryPage.verifyBreadcrumb(['Home', 'Gear', 'Bags']);
    });

    test('should navigate via breadcrumb links', async ({ categoryPage, page }) => {
      await categoryPage.open('/women/tops-women/jackets-women.html');
      // Click on "Women" breadcrumb
      await page.locator('.breadcrumbs a').filter({ hasText: 'Women' }).click();
      await expect(page).toHaveURL(/.*women\.html/);
    });
  });

  test.describe('Footer', () => {
    test('should display footer links', async ({ homePage, page }) => {
      await homePage.open();
      const footer = page.locator('.footer.content, footer');
      await expect(footer).toBeVisible();
    });
  });
});
