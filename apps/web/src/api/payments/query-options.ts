export function getPaymentMethodQueryKey() {
  return ['GetPaymentMethod'] as const;
}

export type GetPaymentMethodQueryKey = ReturnType<
  typeof getPaymentMethodQueryKey
>;

export function getSubscriberInfoQueryKey() {
  return ['GetSubscriberInfo'] as const;
}

export type GetSubscriberInfoQueryKey = ReturnType<
  typeof getSubscriberInfoQueryKey
>;

export function listStripeTransactionsQueryKey() {
  return ['listStripeTransactions'] as const;
}

export type ListStripeTransactionsQueryKey = ReturnType<
  typeof listStripeTransactionsQueryKey
>;
