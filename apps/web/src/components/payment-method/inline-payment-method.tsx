import { getPaymentMethodQuery } from '@/api/payments/get';
import { PaymentMethodSkeleton } from './payment-method-skeleton';
import { PaymentMethodInfo } from './payment-method-info';
import {
  PaymentMethodUpdate,
  PaymentMethodUpdateProps
} from './payment-method-update';
import { useGraphqlClient } from '@/libs/amplify/client';
import { authStore } from '@/stores/auth-store';
import { useQuery } from '@tanstack/react-query';

export type InlinePaymentMethodProps = Pick<
  PaymentMethodUpdateProps,
  'paymentMethodRef' | 'showOnlyCard'
>;

export function InlinePaymentMethod(props: InlinePaymentMethodProps) {
  const graphqlClient = useGraphqlClient();
  const user = authStore.useTracked.user();
  const userId = user?.id ?? '';
  const paymentMethodId = user?.['custom:stripe_payment_id'];
  const { data: paymentMethod, isLoading } = useQuery(
    getPaymentMethodQuery(graphqlClient, userId, paymentMethodId)
  );

  if (!paymentMethodId) {
    return <PaymentMethodUpdate {...props} />;
  }

  if (paymentMethod && !isLoading) {
    return <PaymentMethodInfo paymentMethod={paymentMethod} />;
  }

  return <PaymentMethodSkeleton />;
}
