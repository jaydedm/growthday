import * as stripe from 'stripe';
import { MembershipStatus } from '@/common/types/types-revenue-cat';

const ENTITLEMENTS_TO_SKIP = new Set([
  'price_1JRuTlFBHm5Si8uCKGgCc7OG',
  'price_1JEU1LFBHm5Si8uChLD1Neak',
  'price_1JRuUHFBHm5Si8uCW7Gt4zWs',
  'price_1JETzmFBHm5Si8uCJmwJ4eW0'
]);

//In mem cache
const membershipStatusCache = new Map();

export async function getMembershipStatusWithCache(
  uuid: string,
  customerId: string
) {
  if (membershipStatusCache.has(uuid)) {
    return membershipStatusCache.get(uuid);
  }
  const status = await calculateMembershipStatus(uuid, customerId);
  membershipStatusCache.set(uuid, status);
  return status;
}

// Calculate membership status from Stripe subscriptions
async function calculateMembershipStatus(uuid: string, customerId: string) {
  try {
    // Fetch all subscriptions for the customer
    // @ts-ignore
    const subscriptions = await stripe.subscriptions.list({
      customer: customerId,
      limit: 100
    });

    if (subscriptions.data.length === 0) {
      return MembershipStatus.NONE;
    }

    // Filter and sort subscriptions
    const filteredSubs = subscriptions.data
      .filter((sub) => !isVideoOrAudioCourse(sub))
      .sort((a, b) => b.current_period_end - a.current_period_end);

    if (filteredSubs.length === 0) {
      return MembershipStatus.EXPIRED;
    }

    const activeSubs = filteredSubs.filter((sub) =>
      ['active', 'trialing', 'past_due'].includes(sub.status)
    );

    if (activeSubs.length === 0) {
      return MembershipStatus.EXPIRED;
    }

    const latestActiveSub = filteredSubs[0];
    return determineSubscriptionStatus(latestActiveSub);
  } catch (error) {
    console.error(
      `Failed to calculate membership status for UUID ${uuid}:`,
      error
    );
    return MembershipStatus.UNKNOWN;
  }
}

function determineSubscriptionStatus(subscription) {
  const willNotRenew = subscription.cancel_at_period_end;

  switch (subscription.status) {
    case 'active':
      return willNotRenew
        ? MembershipStatus.CANCELLED
        : MembershipStatus.ACTIVE;
    case 'trialing':
      return willNotRenew
        ? MembershipStatus.CANCELLED_TRIAL
        : MembershipStatus.TRIAL;
    case 'past_due':
      if (
        subscription.trial_end &&
        Date.now() / 1000 < subscription.trial_end
      ) {
        return willNotRenew
          ? MembershipStatus.GRACE_PERIOD_TRIAL
          : MembershipStatus.GRACE_PERIOD;
      }
      return MembershipStatus.GRACE_PERIOD;
    case 'incomplete':
    case 'incomplete_expired':
      return MembershipStatus.PAUSED;
    default:
      return MembershipStatus.UNKNOWN;
  }
}

function isVideoOrAudioCourse(subscription: any) {
  return subscription.items.data.some((item) =>
    ENTITLEMENTS_TO_SKIP.has(item.price.id)
  );
}
