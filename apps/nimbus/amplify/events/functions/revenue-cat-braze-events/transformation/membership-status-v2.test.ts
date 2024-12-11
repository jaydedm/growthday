import { jsonFromFile } from '../../../common/test/test-utils';
import {
  RcAutoRenewalStatus,
  RcPaginated,
  RcStore,
  RcSubscription,
  RcSubscriptionStatus
} from '../../../common/client/revenuecat-client';
import { getMembershipStatusV2 } from './membership-status-v2';

const EXPIRED = [
  mockSubscription('expired', '2024-01-01', '01-STARTER'),
  mockSubscription('expired', '2024-02-01', '01-PRO'),
  mockSubscription('expired', '2024-03-01', '01_MASTERY')
];

describe('getMembershipStatusV2', () => {
  it('renewing active sub returns active status', () => {
    const subscriptions = [
      mockSubscription('active', '2025-01-01', '01_MASTERY'),
      ...EXPIRED
    ];
    expect(getMembershipStatusV2(subscriptions)).toBe('active');
  });

  it('not renewing active sub returns cancelled status', () => {
    const subscriptions = [
      mockSubscription('active', '2025-01-01', '01_MASTERY', 'will_not_renew'),
      mockSubscription('trialing', '2024-12-01', '01-PRO', 'will_not_renew'),
      ...EXPIRED
    ];
    expect(getMembershipStatusV2(subscriptions)).toBe('cancelled');
  });

  it('promotional subs are not included in status', () => {
    const subscriptions = [
      mockSubscription(
        'active',
        '2025-01-01',
        '01_MASTERY',
        'has_already_renewed'
      ),
      mockSubscription(
        'active',
        '2100-01-01',
        '01_MASTERY',
        'will_not_renew',
        RcStore.PROMOTIONAL
      ),
      ...EXPIRED
    ];
    expect(getMembershipStatusV2(subscriptions)).toBe('active');
  });

  it('renewing trial sub returns trial status', () => {
    const subscriptions = [
      ...EXPIRED,
      mockSubscription('trialing', '2025-01-01', '01_MASTERY', 'will_renew')
    ];
    expect(getMembershipStatusV2(subscriptions)).toBe('trial');
  });

  it('converted trial sub returns active status', () => {
    const subscriptions = [
      ...EXPIRED,
      mockSubscription(
        'trialing',
        '2025-01-01',
        '01_MASTERY',
        'has_already_renewed'
      )
    ];
    expect(getMembershipStatusV2(subscriptions)).toBe('active');
  });

  it('not renewing trial sub returns cancelled_trial status', () => {
    const subscriptions = [
      ...EXPIRED,
      mockSubscription('trialing', '2025-01-01', '01_MASTERY', 'will_not_renew')
    ];
    expect(getMembershipStatusV2(subscriptions)).toBe('cancelled_trial');
  });

  it('multiple active subs return active status', () => {
    const subscriptions = [
      mockSubscription('expired', '2025-03-01', '01_MASTERY'),
      // e.g. Stripe subscription bought after BODi
      mockSubscription('active', '2025-01-01', '01_MASTERY'),
      // e.g. BODi subscription
      mockSubscription('active', '2024-12-01', '01-PRO')
    ];
    expect(getMembershipStatusV2(subscriptions)).toBe('active');
  });

  it('in_grace_period sub returns cancelled_trial status', () => {
    const subscriptions = [
      ...EXPIRED,
      mockSubscription('in_grace_period', '2025-01-01', '01_MASTERY')
    ];
    expect(getMembershipStatusV2(subscriptions)).toBe('grace_period');
  });

  it('in_billing_retry sub returns paused status', () => {
    const subscriptions = [
      ...EXPIRED,
      // new Stripe with billing issue
      mockSubscription('in_billing_retry', '2025-01-01', '01_MASTERY'),
      // previous BODi sub
      mockSubscription('active', '2024-12-01', '01_PRO')
    ];
    expect(getMembershipStatusV2(subscriptions)).toBe('grace_period');
  });

  it('audio and video recurring courses are not considered', () => {
    const subscriptions = [
      mockSubscription('active', '2025-01-01', '11_AUDIO_COURSES'),
      mockSubscription('active', '2025-01-01', '11_VIDEO_COURSES'),
      ...EXPIRED
    ];
    expect(getMembershipStatusV2(subscriptions)).toBe('expired');
  });

  // currently we do not differentiate standard and promotional subs
  it('last expired promotional return expired status', () => {
    const subscriptions = [
      mockSubscription(
        'expired',
        '2025-01-01',
        '01_MASTERY',
        'will_not_renew',
        RcStore.PROMOTIONAL
      ),
      mockSubscription('expired', '2024-12-01', '01_MASTERY')
    ];
    expect(getMembershipStatusV2(subscriptions)).toBe('expired');
  });

  it('all expired subs return expired status', () => {
    expect(getMembershipStatusV2(EXPIRED)).toBe('expired');
  });

  it('customer who never had a subscription return expired status', () => {
    expect(getMembershipStatusV2(EXPIRED)).toBe('expired');
  });

  it('active sub from real payload returns active status', () => {
    const subs: RcPaginated<RcSubscription> = jsonFromFile(
      'v2-subscriptions-active.json'
    );
    expect(getMembershipStatusV2(subs.items)).toBe('active');
  });
});

function mockSubscription(
  status: string,
  periodEnds: string,
  entitlement: string,
  autoRenewalStatus: string = 'will_renew',
  store: RcStore = RcStore.APP_STORE
): RcSubscription {
  return {
    auto_renewal_status: autoRenewalStatus as RcAutoRenewalStatus,
    current_period_ends_at: new Date(periodEnds).getTime(),
    // 2024-01-01
    current_period_starts_at: 1704067200000,
    customer_id: 'customer-id',
    entitlements: {
      items: [
        {
          id: 'ent-id',
          display_name: 'Dummy Entitlement',
          lookup_key: 'dummy-entitlement'
        },
        {
          id: 'ent-id',
          display_name: 'Entitlement',
          lookup_key: entitlement
        }
      ],
      next_page: null
    },
    product_id: 'product-id',
    status: status as RcSubscriptionStatus,
    store
  };
}
