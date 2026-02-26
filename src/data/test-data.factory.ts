import { faker } from '@faker-js/faker';
import { CustomerData, AddressData, ProductData } from '../types';

export class TestDataFactory {
  /**
   * Generate random customer data
   */
  static createCustomer(overrides?: Partial<CustomerData>): CustomerData {
    return {
      email: `test.${Date.now()}.${faker.number.int(9999)}@example.com`,
      firstname: faker.person.firstName(),
      lastname: faker.person.lastName(),
      password: `Test@${faker.string.alphanumeric(8)}!1`,
      ...overrides,
    };
  }

  /**
   * Generate Polish address data (matching store locale)
   */
  static createPolishAddress(overrides?: Partial<AddressData>): AddressData {
    return {
      firstname: faker.person.firstName(),
      lastname: faker.person.lastName(),
      company: faker.company.name(),
      street: [faker.location.streetAddress()],
      city: faker.helpers.arrayElement(['Warszawa', 'Kraków', 'Wrocław', 'Poznań', 'Gdańsk', 'Łódź']),
      region: 'Mazowieckie',
      regionId: 0,
      postcode: faker.helpers.replaceSymbols('##-###'),
      countryId: 'PL',
      telephone: faker.helpers.replaceSymbols('+48 ### ### ###'),
      ...overrides,
    };
  }

  /**
   * Generate US address data (Magento Luma default)
   */
  static createUSAddress(overrides?: Partial<AddressData>): AddressData {
    return {
      firstname: faker.person.firstName(),
      lastname: faker.person.lastName(),
      street: [faker.location.streetAddress()],
      city: 'New York',
      region: 'New York',
      regionId: 43,
      postcode: '10001',
      countryId: 'US',
      telephone: faker.phone.number(),
      ...overrides,
    };
  }

  /**
   * Known products from the Magento Luma demo store
   */
  static readonly KNOWN_PRODUCTS = {
    RADIANT_TEE: {
      name: 'Radiant Tee',
      sku: 'WS12',
      price: 22.0,
      url: '/radiant-tee.html',
    },
    BREATHE_EASY_TANK: {
      name: 'Breathe-Easy Tank',
      sku: 'WT09',
      price: 34.0,
      url: '/breathe-easy-tank.html',
    },
    ARGUS_ALL_WEATHER_TANK: {
      name: 'Argus All-Weather Tank',
      sku: 'MT07',
      price: 22.0,
      url: '/argus-all-weather-tank.html',
    },
    HERO_HOODIE: {
      name: 'Hero Hoodie',
      sku: 'MH07',
      price: 54.0,
      url: '/hero-hoodie.html',
    },
    PUSH_IT_MESSENGER_BAG: {
      name: 'Push It Messenger Bag',
      sku: '24-WB04',
      price: 45.0,
      url: '/push-it-messenger-bag.html',
    },
    OVERNIGHT_DUFFLE: {
      name: 'Overnight Duffle',
      sku: '24-WB07',
      price: 45.0,
      url: '/overnight-duffle.html',
    },
    DRIVEN_BACKPACK: {
      name: 'Driven Backpack',
      sku: '24-WB03',
      price: 36.0,
      url: '/driven-backpack.html',
    },
    FUSION_BACKPACK: {
      name: 'Fusion Backpack',
      sku: '24-MB02',
      price: 59.0,
      url: '/fusion-backpack.html',
    },
  } as const;

  /**
   * Get a simple product (no configurable options - bags are simplest)
   */
  static getSimpleProduct(): ProductData & { url: string } {
    return { ...this.KNOWN_PRODUCTS.PUSH_IT_MESSENGER_BAG, quantity: 1 };
  }

  /**
   * Get a configurable product (needs size/color selection)
   */
  static getConfigurableProduct(): ProductData & { url: string; size: string; color: string } {
    return {
      ...this.KNOWN_PRODUCTS.RADIANT_TEE,
      quantity: 1,
      size: 'M',
      color: 'Blue',
    };
  }

  /**
   * Available sizes in Luma store
   */
  static readonly SIZES = ['XS', 'S', 'M', 'L', 'XL'] as const;

  /**
   * Common colors in Luma store
   */
  static readonly COLORS = ['Black', 'Blue', 'Gray', 'Green', 'Orange', 'Purple', 'Red', 'White', 'Yellow'] as const;

  /**
   * Search terms that return results
   */
  static readonly SEARCH_TERMS = {
    WITH_RESULTS: ['tee', 'jacket', 'pants', 'bag', 'watch', 'hoodie', 'tank', 'shorts'],
    NO_RESULTS: ['xyznonexistent123', 'qwertyuiopasdf'],
    PARTIAL: ['rad', 'bre', 'her'],
  } as const;

  /**
   * Category paths for navigation tests
   */
  static readonly CATEGORIES = {
    WOMEN_TOPS_JACKETS: { path: '/women/tops-women/jackets-women.html', name: 'Jackets' },
    WOMEN_TOPS_TEES: { path: '/women/tops-women/tees-women.html', name: 'Tees' },
    MEN_TOPS_HOODIES: { path: '/men/tops-men/hoodies-and-sweatshirts-men.html', name: 'Hoodies & Sweatshirts' },
    MEN_BOTTOMS_PANTS: { path: '/men/bottoms-men/pants-men.html', name: 'Pants' },
    GEAR_BAGS: { path: '/gear/bags.html', name: 'Bags' },
    GEAR_WATCHES: { path: '/gear/watches.html', name: 'Watches' },
  } as const;
}
