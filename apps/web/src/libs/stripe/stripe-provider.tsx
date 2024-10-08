'use client';

import { useCurrentLocale } from '@/i18n';
import { Elements } from '@stripe/react-stripe-js';
import { loadStripe, StripeElementsOptions } from '@stripe/stripe-js';
import { useQuery } from '@tanstack/react-query';
import { ReactNode } from 'react';

const STRIPE_PUBLISHABLE_KEY =
  process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY ?? '';

export type StripeProviderProps = StripeElementsOptions & {
  children?: ReactNode;
};

const ELEMENTS_OPTIONS: StripeElementsOptions = {
  fonts: [{ cssSrc: 'https://fonts.googleapis.com/css?family=Inter' }]
};

export function StripeProvider({ children, ...options }: StripeProviderProps) {
  const locale = useCurrentLocale();
  const { data: stripe } = useQuery({
    queryKey: ['stripe'],
    queryFn: () => loadStripe(STRIPE_PUBLISHABLE_KEY)
  });

  return (
    <Elements
      stripe={stripe ?? null}
      options={
        { locale, ...ELEMENTS_OPTIONS, ...options } as StripeElementsOptions
      }
    >
      {children}
    </Elements>
  );
}
