// ============================================
// Shared Types
// ============================================

export interface CustomerData {
  email: string;
  firstname: string;
  lastname: string;
  password: string;
}

export interface AddressData {
  firstname: string;
  lastname: string;
  company?: string;
  street: string[];
  city: string;
  region: string;
  regionId: number;
  postcode: string;
  countryId: string;
  telephone: string;
}

export interface ProductData {
  name: string;
  sku: string;
  price: number;
  quantity?: number;
  size?: string;
  color?: string;
}

export interface CartItemData {
  sku: string;
  qty: number;
  productOption?: {
    extensionAttributes?: {
      configurableItemOptions?: Array<{
        optionId: string;
        optionValue: number;
      }>;
    };
  };
}

export interface ShippingData {
  addressInformation: {
    shippingAddress: AddressData;
    billingAddress: AddressData;
    shippingCarrierCode: string;
    shippingMethodCode: string;
  };
}

export interface PaymentData {
  paymentMethod: {
    method: string;
  };
  billingAddress: AddressData;
}

export interface SearchFilters {
  filterGroups: Array<{
    filters: Array<{
      field: string;
      value: string;
      conditionType: string;
    }>;
  }>;
  pageSize?: number;
  currentPage?: number;
  sortOrders?: Array<{
    field: string;
    direction: 'ASC' | 'DESC';
  }>;
}

export interface ApiResponse<T = unknown> {
  status: number;
  data: T;
  headers: Record<string, string>;
}

export interface MagentoProduct {
  id: number;
  sku: string;
  name: string;
  price: number;
  status: number;
  visibility: number;
  type_id: string;
  weight: number;
  extension_attributes: Record<string, unknown>;
  custom_attributes: Array<{
    attribute_code: string;
    value: string;
  }>;
}

export interface MagentoCartItem {
  item_id: number;
  sku: string;
  qty: number;
  name: string;
  price: number;
  product_type: string;
  quote_id: string;
}

export interface MagentoCartTotals {
  grand_total: number;
  subtotal: number;
  discount_amount: number;
  shipping_amount: number;
  tax_amount: number;
  items_qty: number;
  items: Array<{
    item_id: number;
    price: number;
    qty: number;
    row_total: number;
    name: string;
  }>;
}

export type ShippingMethod = {
  carrier_code: string;
  method_code: string;
  carrier_title: string;
  method_title: string;
  amount: number;
  available: boolean;
};
