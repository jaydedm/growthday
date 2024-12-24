export function getPaymentMethodQueryKey(
  owner: string,
  paymentMethodId?: string
) {
  return [
    'GetPaymentMethod',
    owner,
    ...(paymentMethodId ? [paymentMethodId] : [])
  ] as const;
}

export type GetPaymentMethodQueryKey = ReturnType<
  typeof getPaymentMethodQueryKey
>;

export function getStripeScheduledSubscriptionQueryKey(
  owner: string,
  stripeCustomerId?: string,
  scheduleId?: string
) {
  return [
    'GetStripeScheduledSubscription',
    owner,
    ...(stripeCustomerId ? [stripeCustomerId] : []),
    ...(scheduleId ? [scheduleId] : [])
  ] as const;
}

export type GetStripeScheduledSubscriptionQueryKey = ReturnType<
  typeof getStripeScheduledSubscriptionQueryKey
>;

export function listStripeTransactionsQueryKey(
  owner: string,
  stripeCustomerId?: string
) {
  return [
    'ListStripeTransactions',
    owner,
    ...(stripeCustomerId ? [stripeCustomerId] : [])
  ] as const;
}

export type ListStripeTransactionsQueryKey = ReturnType<
  typeof listStripeTransactionsQueryKey
>;

export function listStripeSubscriptionsQueryKey(
  owner: string,
  stripeCustomerId?: string
) {
  return [
    'ListStripeSubscriptions',
    owner,
    ...(stripeCustomerId ? [stripeCustomerId] : [])
  ] as const;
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
