import { StripeSubscription } from '@/api/payments/types';
import { Entitlement } from '@/entitlements/enums';
import { RevenueCatStore, RevenueCatSubscriber } from '@/entitlements/types';
import type { Schema } from '@/schema';
import { Trans } from '@lingui/macro';
import startCase from 'lodash-es/startCase';

export function getSubscriptionStatus(
  subscription?: StripeSubscription | null
) {
  const isTrial = subscription?.status === 'trialing';
  const isCanceled = !!subscription?.canceledAt;
  const isExpired = subscription?.status === 'canceled';
  const date = isExpired
    ? subscription?.endedAt
    : isTrial
      ? subscription?.trialEnd
      : subscription?.periodEnd;

  const dateLabel = isExpired ? (
    <Trans id="settings.membership-and-billing.expiredOn">Expired On</Trans>
  ) : isCanceled ? (
    <Trans id="settings.membership-and-billing.expiresOn">Expires On</Trans>
  ) : isTrial ? (
    <Trans id="settings.membership-and-billing.trialEnds">Trial Ends</Trans>
  ) : (
    <Trans id="settings.membership-and-billing.nextPaymentDue">
      Next Payment Due
    </Trans>
  );

  return {
    isTrial,
    isCanceled,
    isExpired,
    date,
    dateLabel
  };
}

function mapRevenueCatStoreToDataStore(
  store: RevenueCatStore | 'promotional'
): Schema['Product']['type']['store'] | undefined {
  switch (store) {
    case 'app_store':
    case 'mac_app_store':
      return 'APP_STORE';
    case 'play_store':
      return 'PLAY_STORE';
  }
}

export function getExternalSubscriptionInfo(
  subscriberInfo?: RevenueCatSubscriber | null
) {
  if (subscriberInfo?.entitlements) {
    // CHeck for membership subscription entitlements, if exist
    const subscriptionEntitlement = [
      Entitlement.MASTERY,
      Entitlement.PRO,
      Entitlement.STARTER
    ].find((entitlement) => subscriberInfo.entitlements[entitlement]);

    if (subscriptionEntitlement) {
      const entitlement = subscriberInfo.entitlements[subscriptionEntitlement];
      const subscription =
        subscriberInfo.subscriptions[entitlement.product_identifier];

      // For Android products, the productId is in the format "product_identifier:product_plan_identifier"
      // For IOS, Kajabi, BODi products, the productId will be product_identifier
      const productId =
        subscription.store === 'play_store' &&
        entitlement.product_plan_identifier
          ? `${entitlement.product_identifier}:${entitlement.product_plan_identifier}`
          : entitlement.product_identifier;

      return {
        store: mapRevenueCatStoreToDataStore(subscription.store),
        productId,
        managementUrl: subscriberInfo.managementUrl,
        periodStart: entitlement.purchase_date,
        periodEnd: entitlement.expires_date,
        entitlement: subscriptionEntitlement
      };
    }
  }
}

/**
 * Example:
 * Input: "02_HIGH_PERFORMANCE_SYSTEM"
 * Output: "High Performance System"
 */
export function getProductNameByEntitlement(entitlement: Entitlement) {
  return startCase(entitlement.toLowerCase().replace(/^\d+_/, ''));
}
