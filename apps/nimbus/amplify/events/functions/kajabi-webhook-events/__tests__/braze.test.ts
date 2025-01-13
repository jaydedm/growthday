import {
  createPurchaseEvent,
  createCustomEvent,
  determineKajabiSubscriptionStatus
} from '../braze';
import { BrazeEventName, BrazeStore } from '../../../common/types/types-braze';
import { KajabiPurchase } from '../types';
import { MembershipStatus } from '../../../common/types/types-revenue-cat';
import {
  BillingInterval,
  NimbusProduct,
  NimbusEntitlements
} from '../../../common/client/nimbus-client';

describe('braze.ts', () => {
  const mockUuid = '4c5fb592-58c5-411e-88e3-b028111d6663';
  const mockEmail = 'test@example.com';

  const mockEntitlement: NimbusEntitlements = {
    identifier: 'test-entitlement',
    revenueCatEntitlementId: '01_MASTERY'
  };

  const mockProduct: NimbusProduct = {
    id: 'test-id',
    billingInterval: BillingInterval.MONTH,
    businessUnit: 'test-unit',
    entitlements: [mockEntitlement],
    name: 'Test Product',
    priceId: 'test-price-id',
    productCategory: 'test-category',
    productId: 'test-product-id',
    productNamespace: 'test-namespace',
    store: BrazeStore.KAJABI
  };

  const mockPurchase: KajabiPurchase = {
    purchaseDate: new Date('2024-01-01'),
    currency: 'USD',
    amount: 1000, // $10.00
    transactionId: 'test-transaction',
    interval: 'month',
    intervalCount: 1,
    offerId: 'test-offer-id',
    offerType: 'test-offer-type',
    offerTitle: 'Test Offer',
    offerInternalTitle: 'Test Internal Offer',
    paymentProcessor: 'test-processor',
    paymentMethod: 'test-method'
  };

  describe('createPurchaseEvent', () => {
    it('should create a valid purchase event', () => {
      const result = createPurchaseEvent(
        mockUuid,
        mockEmail,
        mockPurchase,
        BrazeEventName.INITIAL_PURCHASE,
        mockProduct,
        'test-campaign'
      );

      expect(result).toEqual({
        external_id: mockUuid,
        email: mockEmail,
        time: mockPurchase.purchaseDate.toISOString(),
        product_id: mockProduct.productNamespace,
        currency: mockPurchase.currency,
        price: 10.0,
        quantity: 1,
        properties: {
          billing_interval: mockProduct.billingInterval,
          business_unit: mockProduct.businessUnit,
          category: mockProduct.productCategory,
          period_type: 'NORMAL',
          price_in_purchased_currency: 10.0,
          source_price_id: mockProduct.priceId,
          source_product_id: mockProduct.productId,
          store: BrazeStore.KAJABI,
          transaction_id: mockPurchase.transactionId,
          product_name: mockProduct.name,
          product_interval: mockProduct.billingInterval,
          type: BrazeEventName.INITIAL_PURCHASE,
          campaign_id: 'test-campaign'
        }
      });
    });

    it('should handle missing campaign ID', () => {
      const result = createPurchaseEvent(
        mockUuid,
        mockEmail,
        mockPurchase,
        BrazeEventName.INITIAL_PURCHASE,
        mockProduct
      );

      expect(result.properties?.campaign_id).toBeUndefined();
    });

    it('should convert price from cents to dollars', () => {
      const purchaseWithCents = {
        ...mockPurchase,
        amount: 12345 // $123.45
      };

      const result = createPurchaseEvent(
        mockUuid,
        mockEmail,
        purchaseWithCents,
        BrazeEventName.INITIAL_PURCHASE,
        mockProduct
      );

      expect(result.price).toBe(123.45);
      expect(result.properties?.price_in_purchased_currency).toBe(123.45);
    });

    it('should handle missing price ID', () => {
      const productWithoutPriceId: NimbusProduct = {
        ...mockProduct,
        priceId: '' // Using empty string instead of undefined
      };

      const result = createPurchaseEvent(
        mockUuid,
        mockEmail,
        mockPurchase,
        BrazeEventName.INITIAL_PURCHASE,
        productWithoutPriceId
      );

      expect(result.properties?.source_price_id).toBe('');
    });
  });

  describe('createCustomEvent', () => {
    it('should create a valid custom event', () => {
      const result = createCustomEvent(
        mockUuid,
        mockEmail,
        BrazeEventName.INITIAL_PURCHASE,
        mockProduct,
        'test-campaign'
      );

      expect(result).toMatchObject({
        external_id: mockUuid,
        name: BrazeEventName.INITIAL_PURCHASE.toString().toLowerCase(),
        email: mockEmail,
        properties: {
          billing_interval: mockProduct.billingInterval,
          business_unit: mockProduct.businessUnit,
          category: mockProduct.productCategory,
          campaign_id: 'test-campaign',
          environment: 'PRODUCTION',
          product_id: mockProduct.productNamespace,
          source_price_id: mockProduct.priceId,
          source_product_id: mockProduct.productId,
          store: BrazeStore.KAJABI,
          type: BrazeEventName.INITIAL_PURCHASE
        }
      });

      expect(result.time).toBeDefined();
      expect(result.properties?.event_timestamp_ms).toBeDefined();
    });

    it('should handle missing campaign ID', () => {
      const result = createCustomEvent(
        mockUuid,
        mockEmail,
        BrazeEventName.INITIAL_PURCHASE,
        mockProduct
      );

      expect(result.properties?.campaign_id).toBe('');
    });

    it('should convert event name to lowercase', () => {
      const result = createCustomEvent(
        mockUuid,
        mockEmail,
        BrazeEventName.INITIAL_PURCHASE,
        mockProduct
      );

      expect(result.name).toBe(
        BrazeEventName.INITIAL_PURCHASE.toString().toLowerCase()
      );
    });

    it('should include current timestamp', () => {
      const before = Date.now();
      const result = createCustomEvent(
        mockUuid,
        mockEmail,
        BrazeEventName.INITIAL_PURCHASE,
        mockProduct
      );
      const after = Date.now();

      const timestamp = result.properties?.event_timestamp_ms;
      expect(timestamp).toBeDefined();
      expect(typeof timestamp).toBe('number');
      expect(timestamp).toBeGreaterThanOrEqual(before);
      expect(timestamp).toBeLessThanOrEqual(after);
    });
  });

  describe('determineKajabiSubscriptionStatus', () => {
    it('should return ACTIVE for subscription purchase', () => {
      const result = determineKajabiSubscriptionStatus(mockPurchase);
      expect(result).toBe(MembershipStatus.ACTIVE);
    });

    it('should return null for non-subscription purchase', () => {
      const oneTimePurchase: KajabiPurchase = {
        ...mockPurchase,
        interval: undefined,
        intervalCount: undefined
      };
      const result = determineKajabiSubscriptionStatus(oneTimePurchase);
      expect(result).toBeNull();
    });
  });
});
