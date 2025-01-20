import {
  mapToBrazeAttribute,
  mapToBrazeCustomEvent,
  mapToBrazePurchase,
  toBrazeEventName
} from './mapping';
import {
  RcWebhookEventType,
  RevenueCatEvent
} from '../../../common/types/types-revenue-cat';
import { BrazeEventName, BrazeStore } from '../../../common/types/types-braze';
import { deepCopy, RC_EVENT } from '../../../common/test/test-utils';
import {
  BillingInterval,
  NimbusProduct
} from '../../../common/client/nimbus-client';

const appleProduct: NimbusProduct = {
  id: 'product-dynamo-id',
  billingInterval: BillingInterval.MONTH,
  businessUnit: 'GD',
  entitlements: [
    {
      identifier: '01_MASTERY',
      revenueCatEntitlementId: 'entl122ff218ed'
    }
  ],
  name: 'Apple Mastery monthly',
  priceId: 'com.growthday.app.mastery.monthly',
  productCategory: 'CORE_APP_SUBSCRIPTION',
  productNamespace: '01_Mastery',
  productId: 'com.growthday.app.mastery.monthly',
  store: BrazeStore.APP_STORE
};

jest.mock('../../../common/client/revenuecat-client', () => {
  return {
    ...jest.requireActual('../../../common/client/revenuecat-client'),
    getRcCustomer: jest.fn(() => {
      return {
        activeEntitlementIds: ['entitlement-01', 'entitlement-02'],
        // mock returns no subs which results in membership status `none`
        subscriptions: []
      };
    })
  };
});

const subscriberAttributes = {
  $displayName: {
    updated_at_ms: 1729600265663,
    value: 'John Michael Doe'
  },
  $email: {
    updated_at_ms: 1729600265663,
    value: 'johndoe@example.com'
  },
  $phoneNumber: {
    updated_at_ms: 1729600265663,
    value: '+12345678900'
  },
  $gender: {
    updated_at_ms: 1729600265663,
    value: 'MALE'
  },
  attributeWithoutDollar: {
    updated_at_ms: 1729600265663,
    value: 'value'
  },
  $attribute_mixedCasing: {
    updated_at_ms: 1729600265663,
    value: 'value'
  }
};

describe('toBrazeEventName', () => {
  test.each([
    {
      rcEventType: 'INITIAL_PURCHASE',
      periodType: 'NORMAL',
      expectedType: 'initial_purchase'
    },
    {
      rcEventType: 'INITIAL_PURCHASE',
      periodType: 'TRIAL',
      expectedType: 'trial_started'
    },
    {
      rcEventType: 'RENEWAL',
      periodType: 'NORMAL',
      expectedType: 'renewal'
    },
    {
      rcEventType: 'RENEWAL',
      periodType: 'NORMAL',
      expectedType: 'trial_converted',
      isTrialConversion: true
    },
    {
      rcEventType: 'NON_RENEWING_PURCHASE',
      periodType: 'NORMAL',
      expectedType: 'non_subscription_purchase'
    },
    {
      rcEventType: 'NON_RENEWING_PURCHASE',
      periodType: 'PROMOTIONAL',
      store: 'APP_STORE',
      expectedType: 'non_subscription_purchase'
    },
    {
      rcEventType: 'NON_RENEWING_PURCHASE',
      periodType: 'PROMOTIONAL',
      store: 'PROMOTIONAL',
      expectedType: 'promo_granted'
    },
    {
      rcEventType: 'CANCELLATION',
      periodType: 'NORMAL',
      expectedType: 'cancellation'
    },
    {
      rcEventType: 'CANCELLATION',
      periodType: 'PROMOTIONAL',
      expectedType: 'cancellation'
    },
    {
      rcEventType: 'CANCELLATION',
      periodType: 'TRIAL',
      expectedType: 'trial_cancelled'
    },
    {
      rcEventType: 'UNCANCELLATION',
      periodType: 'NORMAL',
      expectedType: 'uncancellation'
    },
    {
      rcEventType: 'UNCANCELLATION',
      periodType: 'TRIAL',
      expectedType: 'uncancellation'
    },
    {
      rcEventType: 'SUBSCRIPTION_PAUSED',
      periodType: 'NORMAL',
      expectedType: 'subscription_paused'
    },
    {
      rcEventType: 'EXPIRATION',
      periodType: 'NORMAL',
      expectedType: 'expiration'
    },
    {
      rcEventType: 'EXPIRATION',
      periodType: 'PROMOTIONAL',
      expectedType: 'expiration'
    },
    {
      rcEventType: 'BILLING_ISSUE',
      periodType: 'NORMAL',
      expectedType: 'billing_issue'
    },
    {
      rcEventType: 'BILLING_ISSUE',
      periodType: 'TRIAL',
      expectedType: 'billing_issue'
    },
    {
      rcEventType: 'PRODUCT_CHANGE',
      periodType: 'NORMAL',
      expectedType: 'product_change'
    },
    {
      rcEventType: 'PRODUCT_CHANGE',
      periodType: 'TRIAL',
      expectedType: 'product_change'
    }
  ])(
    'should return $expectedType for $rcEventType and $periodType',
    ({
      rcEventType,
      periodType,
      store = 'APP_STORE',
      isTrialConversion = false,
      expectedType
    }) => {
      const rcEvent: RevenueCatEvent = deepCopy(RC_EVENT);
      rcEvent.event = rcEventType as RcWebhookEventType;
      rcEvent.properties.periodType = periodType;
      rcEvent.properties.store = store;
      rcEvent.properties.isTrialConversion = isTrialConversion;

      expect(toBrazeEventName(rcEvent)).toEqual(expectedType);
    }
  );
});

describe('mapToBrazeAttribute', () => {
  test.each([
    {
      store: 'APP_STORE',
      eventName: BrazeEventName.INITIAL_PURCHASE,
      expectedMembershipStatus: 'none'
    },
    {
      store: 'PROMOTIONAL',
      eventName: BrazeEventName.INITIAL_PURCHASE,
      expectedMembershipStatus: undefined
    },
    {
      store: 'PROMOTIONAL',
      eventName: BrazeEventName.EXPIRATION,
      expectedMembershipStatus: 'none'
    }
  ])(
    'should map to Braze user attributes for store $store and $eventName',
    async ({ store, eventName, expectedMembershipStatus }) => {
      const rcEvent: RevenueCatEvent = deepCopy(RC_EVENT);

      rcEvent.properties.store = store;
      rcEvent.properties.subscriberAttributes = subscriberAttributes;

      const userAttributes = await mapToBrazeAttribute(
        rcEvent.properties,
        eventName
      );

      expect(userAttributes).toEqual({
        external_id: '4c6a8c7d-825f-4c19-b783-de13d1af28e8',
        email: 'johndoe@example.com',
        first_name: 'John Michael',
        last_name: 'Doe',
        gender: 'M',
        phone: '+12345678900',
        active_entitlement_ids: ['entitlement-01', 'entitlement-02'],
        gd_membership_status: expectedMembershipStatus
      });
    }
  );
});

describe('mapToBrazePurchase', () => {
  it('should map to Braze purchase event', () => {
    const rcEvent: RevenueCatEvent = deepCopy(RC_EVENT);

    rcEvent.properties.subscriberAttributes = subscriberAttributes;
    const eventName: BrazeEventName = BrazeEventName.INITIAL_PURCHASE;

    const purchaseEvent = mapToBrazePurchase(
      rcEvent,
      eventName,
      'johndoe@example.com',
      appleProduct
    );

    expect(purchaseEvent).toEqual({
      external_id: '4c6a8c7d-825f-4c19-b783-de13d1af28e8',
      email: 'johndoe@example.com',
      product_id: '01_Mastery',
      currency: 'USD',
      price: 29,
      quantity: 1,
      time: '2024-09-16T16:06:00.000Z',
      properties: {
        billing_interval: 'MONTH',
        business_unit: 'GD',
        category: 'CORE_APP_SUBSCRIPTION',
        offer_code: null,
        original_transaction_id: 'si_QrQHd7k9ngCeRl',
        period_type: 'NORMAL',
        presented_offering_id: null,
        price_in_purchased_currency: 29,
        renewal_number: 1,
        source_price_id: 'com.growthday.app.mastery.monthly',
        source_product_id: 'com.growthday.app.mastery.monthly',
        store: 'APP_STORE',
        tax_percentage: null,
        transaction_id: 'si_QrQHd7k9ngCeRl',
        type: 'initial_purchase'
      }
    });
  });
});

describe('mapToBrazeCustomEvent', () => {
  it('should map to Braze custom event', () => {
    const rcEvent: RevenueCatEvent = deepCopy(RC_EVENT);
    const eventName: BrazeEventName = BrazeEventName.INITIAL_PURCHASE;

    const customEvent = mapToBrazeCustomEvent(
      rcEvent,
      eventName,
      'johndoe@example.com',
      appleProduct
    );

    expect(customEvent).toEqual({
      external_id: '4c6a8c7d-825f-4c19-b783-de13d1af28e8',
      name: 'initial_purchase',
      email: 'johndoe@example.com',
      time: '2024-09-17T15:00:00.000Z',
      properties: {
        app_user_id: '4c6a8c7d-825f-4c19-b783-de13d1af28e8',
        billing_interval: 'MONTH',
        business_unit: 'GD',
        category: 'CORE_APP_SUBSCRIPTION',
        commission_percentage: null,
        country_code: 'SK',
        currency: 'USD',
        entitlement_ids: [
          'com.growthday.app.standard.annual',
          'rc_promo_01_MASTERY'
        ],
        environment: 'SANDBOX',
        event_timestamp_ms: 1726503106884,
        expiration_at_ms: 1729094760000,
        id: '95BD171B-964B-4DDE-9E42-A12B507F5460',
        is_family_share: false,
        offer_code: null,
        original_transaction_id: 'si_QrQHd7k9ngCeRl',
        period_type: 'NORMAL',
        presented_offering_id: null,
        price: 29,
        price_in_purchased_currency: 29,
        product_id: '01_Mastery',
        purchased_at_ms: 1726502760000,
        renewal_number: 1,
        source_price_id: 'com.growthday.app.mastery.monthly',
        source_product_id: 'com.growthday.app.mastery.monthly',
        store: 'APP_STORE',
        takehome_percentage: 0.9607,
        tax_percentage: null,
        transaction_id: 'si_QrQHd7k9ngCeRl',
        type: 'initial_purchase'
      }
    });
  });
});
