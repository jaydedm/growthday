import { getRcSubscriptions } from '@/common/client/revenuecat-client';
import { AppleConfig } from '../types';

//In mem cache
const subscriptionsCache = new Map();

export async function getSubscriptionsWithCache(
  uuid: string,
  config: AppleConfig
) {
  if (subscriptionsCache.has(uuid)) {
    return subscriptionsCache.get(uuid);
  }
  const data = await getRcSubscriptions(uuid, {
    host: config.RC_HOST,
    apiKey: config.RC_V2_KEY,
    projectId: config.RC_PROJECT_ID
  });
  subscriptionsCache.set(uuid, data);
  return data;
}
