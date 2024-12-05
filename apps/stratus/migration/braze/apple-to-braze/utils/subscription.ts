import axios from 'axios';

//In mem cache
const subscriptionsCache = new Map();

export async function getSubscriptionsWithCache(uuid: string, config: any) {
  if (subscriptionsCache.has(uuid)) {
    return subscriptionsCache.get(uuid);
  }
  const data = await getSubscriptions(uuid, config);
  subscriptionsCache.set(uuid, data);
  return data;
}

async function getSubscriptions(uuid, config) {
  try {
    const response = await axios.get(
      `https://api.revenuecat.com/v2/projects/625793d6/customers/${uuid}/subscriptions`,
      {
        headers: {
          Authorization: `Bearer ${config.RC_V2_KEY}`
        }
      }
    );

    // Transform the API response to match the Subscription interface
    return response.data.items.map((item) => ({
      auto_renewal_status: item.auto_renewal_status,
      current_period_ends_at: item.current_period_ends_at,
      current_period_starts_at: item.current_period_starts_at,
      customer_id: item.customer_id,
      entitlements: item.entitlements,
      ownership: item.ownership,
      product_id: item.product_id,
      pending_changes: item.pending_changes,
      pending_payment: item.pending_payment,
      status: item.status,
      store: item.store
    }));
  } catch (error: any) {
    console.error(
      `Failed to fetch subscriptions for UUID ${uuid}:`,
      error.message
    );
    return [];
  }
}
