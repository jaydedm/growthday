import { StripeSubscription } from '@/api/payments/types';
import { Entitlement } from '@/entitlements/enums';
import {
  RevenueCatEntitlement,
  RevenueCatStore,
  RevenueCatSubscriber,
  RevenueCatSubscription
} from '@/entitlements/types';
import type { Schema } from '@/schema';
import { Trans } from '@lingui/macro';
import dayjs from 'dayjs';

/**
 * Checks if the given date is more than 5 years in the future compared to the current date.
 */
export function isFarInFuture(date?: string | null) {
  if (date) {
    return dayjs(date).diff(dayjs(), 'years') > 5;
  }
  return false;
}

export function getSubscriptionStatus(
  subscription?: StripeSubscription | null
) {
  const isTrial = subscription?.status === 'trialing';
  const isCanceled = !!subscription?.canceledAt;
  const isExpired = subscription?.status === 'canceled';
  const farInFuture = isFarInFuture(subscription?.periodEnd);

  const date = isExpired
    ? subscription?.endedAt
    : isTrial
      ? subscription?.trialEnd
      : !farInFuture
        ? subscription?.periodEnd
        : null;

  const dateLabel = isExpired ? (
    <Trans id="settings.membership-and-billing.expiredOn">Expired On</Trans>
  ) : isCanceled ? (
    <Trans id="settings.membership-and-billing.expiresOn">Expires On</Trans>
  ) : isTrial ? (
    <Trans id="settings.membership-and-billing.trialEnds">Trial Ends</Trans>
  ) : !farInFuture ? (
    <Trans id="settings.membership-and-billing.nextPaymentDue">
      Next Payment Due
    </Trans>
  ) : null;

  return {
    isTrial,
    isCanceled,
    isExpired,
    date,
    dateLabel
  };
}

export function getSubscriptionNameByEntitlement(input: string) {
  switch (input) {
    case Entitlement.MASTERY:
      return 'Mastery';
    case Entitlement.PRO:
      return 'Pro';
    case Entitlement.STARTER:
      return 'Starter';
    default:
      return null;
  }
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

function getProductId(
  entitlement: RevenueCatEntitlement,
  subscription: RevenueCatSubscription
) {
  switch (subscription.store) {
    // For Android products, the productId is in the format "product_identifier:product_plan_identifier"
    case 'play_store':
      if (entitlement.product_plan_identifier) {
        return `${entitlement.product_identifier}:${entitlement.product_plan_identifier}`;
      }
      return entitlement.product_identifier;
    // For IOS, the productId will be product_identifier
    case 'app_store':
    case 'mac_app_store':
      return entitlement.product_identifier;
    // For external, we don't have a product identifier
    default:
      return null;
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

      const productId = getProductId(entitlement, subscription);

      const farInFuture = isFarInFuture(entitlement.expires_date);

      return {
        store: mapRevenueCatStoreToDataStore(subscription.store),
        productId,
        managementUrl: subscriberInfo.managementUrl,
        periodStart: entitlement.purchase_date,
        periodEnd: !farInFuture ? entitlement.expires_date : null,
        entitlement: subscriptionEntitlement
      };
    }
  }
}
