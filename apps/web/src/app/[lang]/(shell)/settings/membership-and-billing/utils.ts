import { StripeSubscription } from '@/api/payments/types';

export function getFilteredSubscription(
  subscriptions: StripeSubscription[] | null = [],
  status: StripeSubscription['status'][] = ['active', 'trialing', 'past_due']
) {
  const subscription = subscriptions?.filter((subscription) =>
    // TODO: check for membership subscriptions only
    status.includes(subscription.status!)
  )?.[0];

  return {
    subscription,
    item: subscription?.lineItems?.[0]
  };
}
