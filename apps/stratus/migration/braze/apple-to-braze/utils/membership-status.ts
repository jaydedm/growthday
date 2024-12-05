import { MembershipStatus } from '@/common/types/types-revenue-cat';

// Constants for Membership Status
const STATUSES_WITH_USER_ACCESS = [
  'active',
  'trialing',
  'is_grace_period',
  'in_billing_retry'
];

const ENTITLEMENTS_TO_SKIP = new Set(['11_AUDIOBOOKS', '11_VIDEO_COURSES']);

// In mem cache
const membershipStatusCache = new Map<string, string>();

export function getMembershipStatusWithCache(uuid: string, subscriptions: any) {
  if (membershipStatusCache.has(uuid)) {
    return membershipStatusCache.get(uuid);
  }
  const status = getMembershipStatusV2(subscriptions);
  membershipStatusCache.set(uuid, status);
  return status;
}

function getMembershipStatusV2(subscriptions: any): MembershipStatus {
  if (subscriptions.length === 0) {
    return MembershipStatus.NONE;
  }

  const filteredSubs = subscriptions
    .filter((sub) => !isVideoOrAudioCourse(sub))
    .sort((a, b) => b.current_period_ends_at - a.current_period_ends_at);

  if (filteredSubs.length === 0) {
    return MembershipStatus.EXPIRED;
  }

  const activeSubs = filteredSubs.filter((sub) =>
    STATUSES_WITH_USER_ACCESS.includes(sub.status)
  );

  if (activeSubs.length === 0) {
    const latestExpired = filteredSubs[0];
    return latestExpired.store === 'promotional'
      ? MembershipStatus.EXPIRED_PROMOTIONAL
      : MembershipStatus.EXPIRED;
  }

  const latestActiveSub = filteredSubs[0];

  switch (latestActiveSub.status) {
    case 'active':
      return latestActiveSub.auto_renewal_status === 'will_not_renew'
        ? MembershipStatus.CANCELLED
        : MembershipStatus.ACTIVE;
    case 'trialing':
      return latestActiveSub.auto_renewal_status === 'will_not_renew'
        ? MembershipStatus.CANCELLED_TRIAL
        : MembershipStatus.TRIAL;
    case 'is_grace_period':
      return latestActiveSub.auto_renewal_status === 'will_not_renew'
        ? MembershipStatus.GRACE_PERIOD_TRIAL
        : MembershipStatus.GRACE_PERIOD;
    case 'in_billing_retry':
      return MembershipStatus.PAUSED;
    default:
      return MembershipStatus.UNKNOWN;
  }
}

function isVideoOrAudioCourse(subscription: any) {
  return subscription.entitlements.items
    .map((item) => item.lookup_key)
    .some((key) => ENTITLEMENTS_TO_SKIP.has(key));
}
