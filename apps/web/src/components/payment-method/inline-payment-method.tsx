import { useGetPaymentMethod } from '@/api/payments/client';
import { PaymentMethodSkeleton } from './payment-method-skeleton';
import { PaymentMethodInfo } from './payment-method-info';
import {
  PaymentMethodUpdate,
  PaymentMethodUpdateProps
} from './payment-method-update';
import { useAuthStore } from '@/stores/auth-store-provider';

export type InlinePaymentMethodProps = Omit<
  PaymentMethodUpdateProps,
  'existingPaymentMethod'
>;

export function InlinePaymentMethod(props: InlinePaymentMethodProps) {
  const authStore = useAuthStore();
  const user = authStore.useTracked.user();
  const paymentMethodId = user?.['custom:stripe_payment_id'];

  const { data: paymentMethod, isLoading } = useGetPaymentMethod();

  if (!paymentMethodId) {
    return <PaymentMethodUpdate {...props} />;
  }

  if (paymentMethod && !isLoading) {
    return (
      <PaymentMethodInfo
        paymentMethod={paymentMethod}
        analyticsParentId={props.analyticsParentId}
        analyticsContext={props.analyticsContext}
      />
    );
  }

  return <PaymentMethodSkeleton />;
}
