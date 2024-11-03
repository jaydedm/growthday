import { PaymentMethodSkeleton } from '@/components/payment-method/payment-method-skeleton';
import { Suspense } from 'react';
import { CreditCardInfoContent } from './credit-card-info-content';

export function CreditCardInfo() {
  return (
    <Suspense fallback={<PaymentMethodSkeleton />}>
      <CreditCardInfoContent />
    </Suspense>
  );
}
