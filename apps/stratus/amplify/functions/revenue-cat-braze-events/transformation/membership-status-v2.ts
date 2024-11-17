import { MembershipStatus } from './membership-status';
import {
  RcAutoRenewalStatus,
  RcSubscription,
  RcSubscriptionStatus,
  RcStore
} from '../client/revenuecat-client';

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
const ENTITLEMENTS_TO_SKIP = new Set(['01_VIDEO_COURSES', '01_AUDIO_COURSES']);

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
    return MembershipStatus.NO_SUBSCRIPTION;
  }

  // Filter active subscriptions
  const activeSubs = subs.filter((sub) =>
    STATUSES_WITH_USER_ACCESS.includes(sub.status)
  );

  if (activeSubs.length === 0) {
    const latestExpired = subs[0];
    return latestExpired.store === RcStore.PROMOTIONAL
      ? MembershipStatus.EXPIRED_PROMOTIONAL
      : MembershipStatus.EXPIRED;
  }

  const latestActiveSub = activeSubs[0];
  switch (latestActiveSub.status) {
    case RcSubscriptionStatus.ACTIVE:
      return latestActiveSub.auto_renewal_status ===
        RcAutoRenewalStatus.WILL_NOT_RENEW
        ? MembershipStatus.CANCELLED
        : MembershipStatus.ACTIVE;
    case RcSubscriptionStatus.TRIALING:
      return latestActiveSub.auto_renewal_status ===
        RcAutoRenewalStatus.WILL_NOT_RENEW
        ? MembershipStatus.CANCELLED_TRIAL
        : MembershipStatus.TRIAL;
    case RcSubscriptionStatus.IN_GRACE_PERIOD:
      return MembershipStatus.GRACE_PERIOD;
    case RcSubscriptionStatus.IN_BILLING_RETRY:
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
