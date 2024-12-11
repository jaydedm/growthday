import {
  RcAutoRenewalStatus,
  RcStore,
  RcSubscription,
  RcSubscriptionStatus
} from '../../../common/client/revenuecat-client';
import { MembershipStatus } from '../../../common/types/types-revenue-cat';

/**
 * A hardcoded list of entitlements for legacy products/subscriptions that
 * should not be reflected in membership status user attribute.
 *
 * These entitlements represent products:
 * - com.growthday.app.audiobooksupgrade.recurring
 * - com.growthday.app.gdcourses.recurring
 *
 * Using entitlements help us to avoid one additional call to RC to map
 * internal product IDs to lookup keys.
 *
 * Note: We need to keep this list in sync with RC manually !!!
 */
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
    .filter((it) => !isVideoOrAudioCourse(it))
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

function isVideoOrAudioCourse(sub: RcSubscription) {
  return sub.entitlements.items
    .map((it) => it.lookup_key)
    .some((item) => ENTITLEMENTS_TO_SKIP.has(item));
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
