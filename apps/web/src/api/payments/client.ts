import { listStripeSubscriptionsQuery } from '@/api/payments/list';
import { Product, StripeSubscription } from '@/api/payments/types';
import { isMembershipProduct } from '@/api/purchase/utils';
import { useGraphqlClient } from '@/libs/amplify/client';
import { authStore } from '@/stores/auth-store';
import { useSuspenseQuery } from '@tanstack/react-query';

export function getFilteredSubscriptions(
  stripeSubscriptions: StripeSubscription[] | null = [],
  status: StripeSubscription['status'][] = ['active', 'trialing', 'past_due']
) {
  const filteredSubscriptions =
    stripeSubscriptions?.filter((subscription) =>
      status.includes(subscription.status!)
    ) ?? [];

  const membershipSubscription = filteredSubscriptions.find((sub) =>
    isMembershipProduct(sub.product as unknown as Product)
  );

  return {
    membershipSubscription,
    subscriptions: filteredSubscriptions
  };
}

export function useStreamingUserSubscriptions() {
  const graphqlClient = useGraphqlClient();
  const user = authStore.useTracked.user();
  const stripeCustomerId = user?.['custom:stripe_customer_id'];
  const { data } = useSuspenseQuery(
    listStripeSubscriptionsQuery(
      graphqlClient,
      user?.id ?? '',
      stripeCustomerId
    )
  );

  const { membershipSubscription, subscriptions } =
    getFilteredSubscriptions(data);

  const { membershipSubscription: expiredSubscription } =
    getFilteredSubscriptions(data, ['canceled']);

  return {
    membershipSubscription,
    subscriptions,
    expiredSubscription
  };
}
