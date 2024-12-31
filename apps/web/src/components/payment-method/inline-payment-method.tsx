import { useGetPaymentMethod } from '@/api/payments/client';
import { PaymentMethodInfo } from './payment-method-info';
import {
  PaymentMethodUpdate,
  PaymentMethodUpdateProps
} from './payment-method-update';

export type InlinePaymentMethodProps = Omit<
  PaymentMethodUpdateProps,
  'existingPaymentMethod'
>;

export function InlinePaymentMethod(props: InlinePaymentMethodProps) {
  const { data: paymentMethod, isLoading } = useGetPaymentMethod();

  if (paymentMethod) {
    return (
      <PaymentMethodInfo
        paymentMethod={paymentMethod}
        analyticsParentId={props.analyticsParentId}
        analyticsContext={props.analyticsContext}
        paymentMethodRef={props.paymentMethodRef}
      />
    );
  }

  return <PaymentMethodUpdate {...props} isLoading={isLoading} />;
}
