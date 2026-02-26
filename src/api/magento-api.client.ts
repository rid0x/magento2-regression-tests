import { APIRequestContext, expect } from '@playwright/test';
import { ENV, API_ROUTES } from '../../config/env.config';
import {
  CustomerData,
  AddressData,
  CartItemData,
  ShippingData,
  PaymentData,
  MagentoProduct,
  MagentoCartItem,
  MagentoCartTotals,
  ShippingMethod,
} from '../types';

export class MagentoApiClient {
  private request: APIRequestContext;
  private adminToken: string = '';
  private customerToken: string = '';

  constructor(request: APIRequestContext) {
    this.request = request;
  }

  // ──── Auth ────

  async getAdminToken(): Promise<string> {
    if (this.adminToken) return this.adminToken;

    const response = await this.request.post(API_ROUTES.ADMIN_TOKEN, {
      data: {
        username: ENV.ADMIN_USERNAME,
        password: ENV.ADMIN_PASSWORD,
      },
    });
    expect(response.ok()).toBeTruthy();
    this.adminToken = (await response.json()) as string;
    return this.adminToken;
  }

  async getCustomerToken(email: string, password: string): Promise<string> {
    const response = await this.request.post(API_ROUTES.CUSTOMER_TOKEN, {
      data: { username: email, password },
    });
    expect(response.ok()).toBeTruthy();
    this.customerToken = (await response.json()) as string;
    return this.customerToken;
  }

  private adminHeaders(): Record<string, string> {
    return { Authorization: `Bearer ${this.adminToken}` };
  }

  private customerHeaders(): Record<string, string> {
    return { Authorization: `Bearer ${this.customerToken}` };
  }

  // ──── Customers ────

  async createCustomer(customer: CustomerData): Promise<{ id: number; email: string }> {
    const token = await this.getAdminToken();
    const response = await this.request.post(API_ROUTES.CUSTOMERS, {
      headers: { Authorization: `Bearer ${token}` },
      data: {
        customer: {
          email: customer.email,
          firstname: customer.firstname,
          lastname: customer.lastname,
          storeId: 1,
          websiteId: 1,
        },
        password: customer.password,
      },
    });
    expect(response.ok()).toBeTruthy();
    return await response.json();
  }

  async getCustomerProfile(): Promise<Record<string, unknown>> {
    const response = await this.request.get(API_ROUTES.CUSTOMER_ME, {
      headers: this.customerHeaders(),
    });
    expect(response.ok()).toBeTruthy();
    return await response.json();
  }

  // ──── Products ────

  async getProduct(sku: string): Promise<MagentoProduct> {
    const token = await this.getAdminToken();
    const response = await this.request.get(API_ROUTES.PRODUCT_BY_SKU(sku), {
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(response.ok()).toBeTruthy();
    return await response.json();
  }

  async searchProducts(searchTerm: string, pageSize: number = 10): Promise<{ items: MagentoProduct[]; total_count: number }> {
    const token = await this.getAdminToken();
    const response = await this.request.get(API_ROUTES.PRODUCTS, {
      headers: { Authorization: `Bearer ${token}` },
      params: {
        'searchCriteria[filter_groups][0][filters][0][field]': 'name',
        'searchCriteria[filter_groups][0][filters][0][value]': `%${searchTerm}%`,
        'searchCriteria[filter_groups][0][filters][0][condition_type]': 'like',
        'searchCriteria[pageSize]': pageSize.toString(),
      },
    });
    expect(response.ok()).toBeTruthy();
    return await response.json();
  }

  // ──── Guest Cart ────

  async createGuestCart(): Promise<string> {
    const response = await this.request.post(API_ROUTES.GUEST_CART);
    expect(response.ok()).toBeTruthy();
    return await response.json();
  }

  async addItemToGuestCart(cartId: string, item: CartItemData): Promise<MagentoCartItem> {
    const response = await this.request.post(API_ROUTES.GUEST_CART_ITEMS(cartId), {
      data: { cartItem: { ...item, quote_id: cartId } },
    });
    expect(response.ok()).toBeTruthy();
    return await response.json();
  }

  async getGuestCartItems(cartId: string): Promise<MagentoCartItem[]> {
    const response = await this.request.get(API_ROUTES.GUEST_CART_ITEMS(cartId));
    expect(response.ok()).toBeTruthy();
    return await response.json();
  }

  async getGuestCartTotals(cartId: string): Promise<MagentoCartTotals> {
    const response = await this.request.get(API_ROUTES.GUEST_CART_TOTALS(cartId));
    expect(response.ok()).toBeTruthy();
    return await response.json();
  }

  async estimateGuestShipping(cartId: string, address: Partial<AddressData>): Promise<ShippingMethod[]> {
    const response = await this.request.post(API_ROUTES.GUEST_CART_SHIPPING(cartId), {
      data: { address },
    });
    expect(response.ok()).toBeTruthy();
    return await response.json();
  }

  async setGuestShippingInfo(cartId: string, shippingData: ShippingData): Promise<Record<string, unknown>> {
    const response = await this.request.post(API_ROUTES.GUEST_CART_SHIPPING_INFO(cartId), {
      data: shippingData,
    });
    expect(response.ok()).toBeTruthy();
    return await response.json();
  }

  async placeGuestOrder(cartId: string, paymentData: PaymentData): Promise<number> {
    const response = await this.request.post(API_ROUTES.GUEST_CART_PAYMENT_INFO(cartId), {
      data: paymentData,
    });
    expect(response.ok()).toBeTruthy();
    return await response.json();
  }

  // ──── Customer Cart ────

  async createCustomerCart(): Promise<number> {
    const response = await this.request.post(API_ROUTES.CUSTOMER_CART, {
      headers: this.customerHeaders(),
    });
    expect(response.ok()).toBeTruthy();
    return await response.json();
  }

  async addItemToCustomerCart(item: CartItemData): Promise<MagentoCartItem> {
    const response = await this.request.post(API_ROUTES.CUSTOMER_CART_ITEMS, {
      headers: this.customerHeaders(),
      data: { cartItem: { ...item, quote_id: 'mine' } },
    });
    expect(response.ok()).toBeTruthy();
    return await response.json();
  }

  async getCustomerCartItems(): Promise<MagentoCartItem[]> {
    const response = await this.request.get(API_ROUTES.CUSTOMER_CART_ITEMS, {
      headers: this.customerHeaders(),
    });
    expect(response.ok()).toBeTruthy();
    return await response.json();
  }

  async getCustomerCartTotals(): Promise<MagentoCartTotals> {
    const response = await this.request.get(API_ROUTES.CUSTOMER_CART_TOTALS, {
      headers: this.customerHeaders(),
    });
    expect(response.ok()).toBeTruthy();
    return await response.json();
  }

  // ──── Search ────

  async searchCatalog(term: string): Promise<{ items: MagentoProduct[]; total_count: number }> {
    return this.searchProducts(term);
  }

  // ──── Categories ────

  async getCategories(): Promise<Record<string, unknown>> {
    const token = await this.getAdminToken();
    const response = await this.request.get(API_ROUTES.CATEGORIES, {
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(response.ok()).toBeTruthy();
    return await response.json();
  }

  // ──── Full Guest Checkout Flow via API ────

  async completeGuestCheckoutViaApi(
    sku: string,
    qty: number,
    email: string,
    address: AddressData
  ): Promise<number> {
    // 1. Create cart
    const cartId = await this.createGuestCart();

    // 2. Add item
    await this.addItemToGuestCart(cartId, { sku, qty });

    // 3. Estimate shipping
    await this.estimateGuestShipping(cartId, {
      countryId: address.countryId,
      postcode: address.postcode,
      region: address.region,
      regionId: address.regionId,
    });

    // 4. Set shipping info
    await this.setGuestShippingInfo(cartId, {
      addressInformation: {
        shippingAddress: address,
        billingAddress: address,
        shippingCarrierCode: 'flatrate',
        shippingMethodCode: 'flatrate',
      },
    });

    // 5. Place order
    const orderId = await this.placeGuestOrder(cartId, {
      paymentMethod: { method: 'checkmo' },
      billingAddress: address,
    });

    return orderId;
  }
}
