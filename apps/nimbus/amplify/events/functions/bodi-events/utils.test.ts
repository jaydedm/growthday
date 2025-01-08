import { BillingInterval } from '../../common/client/nimbus-client';
import { calcSubscriptionExpiryOnRenewal } from './utils';

describe('calcSubscriptionExpiryOnRenewal', () => {
  test.each([
    {
      // standard renewal in the middle of a month
      subscriptionStartDate: '2024-08-15',
      subscriptionRenewedDate: null,
      renewalStartDate: '2024-09-15',
      billingInterval: BillingInterval.MONTH,
      expiryDate: '2024-10-15'
    },
    {
      // late renewal (should have been renewed on 2024-09-15)
      subscriptionStartDate: '2024-08-15',
      subscriptionRenewedDate: null,
      renewalStartDate: '2024-09-18',
      billingInterval: BillingInterval.MONTH,
      expiryDate: '2024-10-18'
    },
    {
      // late renewal (should have been renewed on 2024-09-15)
      subscriptionStartDate: '2024-08-15',
      subscriptionRenewedDate: null,
      renewalStartDate: '2024-10-02',
      billingInterval: BillingInterval.MONTH,
      expiryDate: '2024-11-02'
    },
    {
      // late renewal on the last day of month (September - short month)
      subscriptionStartDate: '2024-08-15',
      subscriptionRenewedDate: null,
      renewalStartDate: '2024-09-30',
      billingInterval: BillingInterval.MONTH,
      expiryDate: '2024-10-30'
    },
    {
      // late renewal on the last day of month (September - short month)
      subscriptionStartDate: '2024-08-15',
      subscriptionRenewedDate: null,
      renewalStartDate: '2024-09-30',
      billingInterval: BillingInterval.MONTH,
      expiryDate: '2024-10-30'
    },
    {
      // late renewal on the last day of month (October - long month)
      subscriptionStartDate: '2024-09-15',
      subscriptionRenewedDate: null,
      renewalStartDate: '2024-10-31',
      billingInterval: BillingInterval.MONTH,
      expiryDate: '2024-11-30'
    },
    {
      // standard renewal on the last day of a month (September - short month)
      subscriptionStartDate: '2024-08-31',
      subscriptionRenewedDate: null,
      renewalStartDate: '2024-09-30',
      billingInterval: BillingInterval.MONTH,
      expiryDate: '2024-10-31'
    },
    {
      // standard renewal on the last day of a month (October - long month)
      subscriptionStartDate: '2024-09-30',
      subscriptionRenewedDate: null,
      renewalStartDate: '2024-10-30',
      billingInterval: BillingInterval.MONTH,
      expiryDate: '2024-11-30'
    },
    {
      // standard renewal, cycle 2
      subscriptionStartDate: '2024-08-15',
      subscriptionRenewedDate: '2024-09-15',
      renewalStartDate: '2024-10-15',
      billingInterval: BillingInterval.MONTH,
      expiryDate: '2024-11-15'
    },
    {
      // late renewed in cycle 1 (September - short month)
      subscriptionStartDate: '2024-08-15',
      subscriptionRenewedDate: '2024-09-30',
      renewalStartDate: '2024-10-30',
      billingInterval: BillingInterval.MONTH,
      expiryDate: '2024-11-30'
    },
    {
      // late renewed in cycle 1 (October - long month)
      subscriptionStartDate: '2024-08-15',
      subscriptionRenewedDate: '2024-10-31',
      renewalStartDate: '2024-11-30',
      billingInterval: BillingInterval.MONTH,
      expiryDate: '2024-12-31'
    },
    {
      // late renewed in cycle 1, late renewal in cycle 2 on the last day of month
      subscriptionStartDate: '2024-08-15',
      subscriptionRenewedDate: '2024-09-30',
      renewalStartDate: '2024-10-31',
      billingInterval: BillingInterval.MONTH,
      expiryDate: '2024-11-30'
    },
    {
      // late renewed in cycle 1, late renewal in cycle 2
      subscriptionStartDate: '2024-08-15',
      subscriptionRenewedDate: '2024-09-30',
      renewalStartDate: '2024-11-02',
      billingInterval: BillingInterval.MONTH,
      expiryDate: '2024-12-02'
    },
    {
      // late renewed in cycle 1, not the last day of month
      subscriptionStartDate: '2024-10-15',
      subscriptionRenewedDate: '2024-11-30',
      renewalStartDate: '2024-12-30',
      billingInterval: BillingInterval.MONTH,
      expiryDate: '2025-01-30'
    },
    {
      // standard renewal
      subscriptionStartDate: '2024-08-15',
      subscriptionRenewedDate: null,
      renewalStartDate: '2024-08-15',
      billingInterval: BillingInterval.YEAR,
      expiryDate: '2025-08-15'
    },
    {
      // late renewal (should have been renewed on 2024-08-15)
      subscriptionStartDate: '2024-08-15',
      subscriptionRenewedDate: null,
      renewalStartDate: '2025-08-31',
      billingInterval: BillingInterval.YEAR,
      expiryDate: '2026-08-31'
    },
    {
      // late renewal (should have been renewed on 2024-08-15)
      subscriptionStartDate: '2024-08-15',
      subscriptionRenewedDate: null,
      renewalStartDate: '2025-09-02',
      billingInterval: BillingInterval.YEAR,
      expiryDate: '2026-09-02'
    },
    {
      // renewed in standard time, standard renewal again on the last day of a month
      subscriptionStartDate: '2024-08-15',
      subscriptionRenewedDate: '2025-08-15',
      renewalStartDate: '2026-08-15',
      billingInterval: BillingInterval.YEAR,
      expiryDate: '2027-08-15'
    },
    {
      // renewed in standard time, late renewal again on the last day of a month
      subscriptionStartDate: '2024-08-15',
      subscriptionRenewedDate: '2025-08-15',
      renewalStartDate: '2026-08-31',
      billingInterval: BillingInterval.YEAR,
      expiryDate: '2027-08-31'
    }
  ])(
    'should return expiry $expiryDate for billing interval $billingInterval',
    async ({
      subscriptionStartDate,
      subscriptionRenewedDate,
      renewalStartDate,
      billingInterval,
      expiryDate
    }) => {
      const calculatedExpiry = calcSubscriptionExpiryOnRenewal(
        new Date(subscriptionStartDate),
        subscriptionRenewedDate ? new Date(subscriptionRenewedDate) : null,
        new Date(renewalStartDate),
        billingInterval
      );

      expect(calculatedExpiry.toISOString()).toBe(
        new Date(expiryDate).toISOString()
      );
    }
  );
});
