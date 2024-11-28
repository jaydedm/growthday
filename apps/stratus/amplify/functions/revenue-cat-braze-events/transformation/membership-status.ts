import { RevenueCatEvent } from '../../../common/types/types-revenue-cat';
import { BrazeEventName } from '../../../common/types/types-braze';

/**
 * A hardcoded list of legacy subscriptions that should not be reflected
 * in membership status user attribute.
 *
 * Note: We need to keep this list in sync with RC manually !!!
 */
const SUBSCRIPTIONS_WITHOUT_STATUS = [
  'com.growthday.app.audiobooksupgrade.recurring',
  'com.growthday.app.gdcourses.recurring'
];

/**
 * An enum representing GD membership (subscription) status.
 *
 * @see {@link https://www.revenuecat.com/docs/integrations/third-party-integrations/braze#subscription-status-attribute}
 */
// noinspection JSUnusedGlobalSymbols
export enum MembershipStatus {
  // active, paid subscription which is set to renew
  ACTIVE = 'active',
  // active, paid subscription through introductory offer
  INTRO = 'intro',
  // paid subscription which is set to expire
  CANCELLED = 'cancelled',
  // paid subscription in grace period
  GRACE_PERIOD = 'grace_period',
  // trial period
  TRIAL = 'trial',
  // cancelled_trial
  CANCELLED_TRIAL = 'cancelled_trial',
  // was in a trial and has entered grace period
  GRACE_PERIOD_TRIAL = 'grace_period_trial',
  // subscription expired
  EXPIRED = 'expired',
  // granted entitlement
  // - Stripe free sharing (7-d trial) or 6 month free access period
  // - evergreen users, etc.
  PROMOTIONAL = 'promotional',
  // expired granted entitlement
  EXPIRED_PROMOTIONAL = 'expired_promotional',
  // paid subscription which has been paused
  PAUSED = 'paused',
  // customer never had a subscription
  NONE = 'none',
  // fallback value
  UNKNOWN = 'unknown'
}

/**
 * Determines the `gd_membership_status` user attribute given an event
 * and mapped Braze event name. Function returns `undefined` for cases
 * when the membership status should not be changed.
 *
 * Note: RS uses `null` to remove a user attribute, therefore we use
 * `undefined` to indicate no change in the membership status.
 *
 * @param {RevenueCatEvent} event - RC input event.
 * @param {BrazeEventName | string} eventName - mapped Braze event name
 * @return {MembershipStatus | undefined} derived membership status
 */
export function getMembershipStatus(
  event: RevenueCatEvent,
  eventName: BrazeEventName | string
): MembershipStatus | undefined {
  // These legacy subscriptions should not change membership status
  if (SUBSCRIPTIONS_WITHOUT_STATUS.includes(event.properties.productId || '')) {
    return undefined;
  }

  switch (eventName) {
    case BrazeEventName.INITIAL_PURCHASE:
    case BrazeEventName.TRIAL_CONVERTED:
    case BrazeEventName.RENEWAL:
    case BrazeEventName.UNCANCELLATION:
    case BrazeEventName.PRODUCT_CHANGE:
      return MembershipStatus.ACTIVE;
    // Stripe entitlement grants or manual RC promotions do not change membership status
    case BrazeEventName.PROMO_GRANTED:
    case BrazeEventName.NON_SUBSCRIPTION_PURCHASE:
      return undefined;
    case BrazeEventName.TRIAL_STARTED:
      return MembershipStatus.TRIAL;
    case BrazeEventName.TRIAL_CANCELLED:
      return MembershipStatus.CANCELLED_TRIAL;
    case BrazeEventName.CANCELLATION:
      return MembershipStatus.CANCELLED;
    case BrazeEventName.SUBSCRIPTION_PAUSED:
      return MembershipStatus.PAUSED;
    case BrazeEventName.EXPIRATION:
      return MembershipStatus.EXPIRED;
    case BrazeEventName.BILLING_ISSUE:
      return event.properties.periodType === 'TRIAL'
        ? MembershipStatus.GRACE_PERIOD_TRIAL
        : MembershipStatus.GRACE_PERIOD;
    default:
      return undefined;
  }
}
