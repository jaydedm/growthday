import { getMembershipStatusV2 } from '../../../common/membership-status-v2';
import { RcSubscription } from '@/common/client/revenuecat-client';

// In mem cache
const membershipStatusCache = new Map<string, string>();

export function getMembershipStatusWithCache(
  uuid: string,
  subscriptions: RcSubscription[]
) {
  if (membershipStatusCache.has(uuid)) {
    return membershipStatusCache.get(uuid);
  }
  const status = getMembershipStatusV2(subscriptions);
  membershipStatusCache.set(uuid, status);
  return status;
}
