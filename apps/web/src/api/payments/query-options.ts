export function getPaymentMethodQueryKey(owner: string) {
  return ['GetPaymentMethod', owner] as const;
}

export type GetPaymentMethodQueryKey = ReturnType<
  typeof getPaymentMethodQueryKey
>;

export function getStripeScheduledSubscriptionQueryKey(
  owner: string,
  scheduleId?: string
) {
  return [
    'GetStripeScheduledSubscription',
    owner,
    ...(scheduleId ? [scheduleId] : [])
  ] as const;
}

export type GetStripeScheduledSubscriptionQueryKey = ReturnType<
  typeof getStripeScheduledSubscriptionQueryKey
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

export function listStripeExternalSubscriptionsQueryKey(owner: string) {
  return ['ListStripeExternalSubscriptions', owner] as const;
}

export type ListStripeExternalSubscriptionsQueryKey = ReturnType<
  typeof listStripeExternalSubscriptionsQueryKey
>;

export function getStripePriceQueryKey(stripePriceId: string) {
  return ['GetStripePrice', stripePriceId] as const;
}

export type GetStripePriceQueryKey = ReturnType<typeof getStripePriceQueryKey>;

export function getProductByIdQueryKey(
  owner: string,
  productId: string,
  filter: Record<string, string>
) {
  return ['GetProductById', owner, productId, filter] as const;
}
export type GetProductByIdQueryKey = ReturnType<typeof getProductByIdQueryKey>;
