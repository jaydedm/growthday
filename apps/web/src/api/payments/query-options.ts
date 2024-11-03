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
  return ['listStripeTransactions', owner] as const;
}

export type ListStripeTransactionsQueryKey = ReturnType<
  typeof listStripeTransactionsQueryKey
>;
