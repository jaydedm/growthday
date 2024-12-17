import {
  RcAutoRenewalStatus,
  RcStore,
  RcSubscription,
  RcSubscriptionStatus
} from '@/common/client/revenuecat-client';
import { MembershipStatus } from '@/common/types/types-revenue-cat';

const ENTITLEMENTS_TO_SKIP = new Set(['11_AUDIO_COURSES', '11_VIDEO_COURSES']);

/**
 * An array containing the subscription statuses that give access to a user.
 */
const STATUSES_WITH_USER_ACCESS = [
  RcSubscriptionStatus.ACTIVE,
  RcSubscriptionStatus.TRIALING,
  RcSubscriptionStatus.IN_GRACE_PERIOD,
  RcSubscriptionStatus.IN_BILLING_RETRY
];

/**
 * Determines the membership status based on a list of customer subscriptions.
 *
 * @param {RcSubscription[]} subscriptions - An array of subscription objects.
 * @return {string} The membership status.
 */
export function getMembershipStatusV2(subscriptions: RcSubscription[]): string {
  const subs = subscriptions
    .filter((it) => !isVideoOrAudioRcSubscription(it))
    .sort((a, b) => b.current_period_ends_at - a.current_period_ends_at);

  if (subscriptions.length === 0) {
    return MembershipStatus.NONE;
  }

  // Filter active subscriptions (PROMOTIONAL are not included)
  const activeSubs = subs.filter(
    (sub) =>
      sub.store !== RcStore.PROMOTIONAL &&
      STATUSES_WITH_USER_ACCESS.includes(sub.status)
  );

  if (activeSubs.length === 0) {
    return MembershipStatus.EXPIRED;
  }

  const latestActiveSub = activeSubs[0];
  switch (latestActiveSub.status) {
    case RcSubscriptionStatus.ACTIVE:
      return latestActiveSub.auto_renewal_status ===
      RcAutoRenewalStatus.WILL_NOT_RENEW
        ? MembershipStatus.CANCELLED
        : MembershipStatus.ACTIVE;
    case RcSubscriptionStatus.TRIALING:
      return mapTrialingStatus(latestActiveSub);
    // From v2 we cannot differentiate `grace_period` vs `grace_period_trial`
    case RcSubscriptionStatus.IN_GRACE_PERIOD:
    case RcSubscriptionStatus.IN_BILLING_RETRY:
      return MembershipStatus.GRACE_PERIOD;
    case RcSubscriptionStatus.PAUSED:
      return MembershipStatus.PAUSED;
    default:
      return MembershipStatus.UNKNOWN;
  }
}

function mapTrialingStatus(activeSub: RcSubscription) {
  switch (activeSub.auto_renewal_status) {
    // Apple charges for a renewal/conversion up to 24 hours before the actual conversion
    // However, RC sends renewal webhook immediately after a customer is charged
    case RcAutoRenewalStatus.HAS_ALREADY_RENEWED:
      return MembershipStatus.ACTIVE;
    case RcAutoRenewalStatus.WILL_NOT_RENEW:
      return MembershipStatus.CANCELLED_TRIAL;
    default:
      return MembershipStatus.TRIAL;
  }
}

/**
 * Check if a subscription retrieved from RC v2 API is video or audio course.
 */
export function isVideoOrAudioRcSubscription(sub: RcSubscription) {
  return sub.entitlements.items
    .map((it) => it.lookup_key)
    .some((item) => ENTITLEMENTS_TO_SKIP.has(item));
}
