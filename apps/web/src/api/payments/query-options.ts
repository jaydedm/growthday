export function getPaymentMethodQueryKey(owner: string) {
  return ['GetPaymentMethod', owner] as const;
}

export type GetPaymentMethodQueryKey = ReturnType<
  typeof getPaymentMethodQueryKey
>;

export function getSubscriberInfoQueryKey(owner: string) {
  return ['GetSubscriberInfo', owner] as const;
}

export type GetSubscriberInfoQueryKey = ReturnType<
  typeof getSubscriberInfoQueryKey
>;

export function listStripeTransactionsQueryKey(owner: string) {
  return ['ListStripeTransactions', owner] as const;
}

export type ListStripeTransactionsQueryKey = ReturnType<
  typeof listStripeTransactionsQueryKey
>;

export function listStripeSubscriptionsQueryKey(owner: string) {
  return ['ListStripeSubscriptions', owner] as const;
}

export type ListStripeSubscriptionsQueryKey = ReturnType<
  typeof listStripeSubscriptionsQueryKey
>;
