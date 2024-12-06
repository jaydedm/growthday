import { StripePrice as StripePriceType } from '@/api/payments/types';
import { useFormatCurrency } from '@/hooks/use-format-currency';
import { Trans } from '@lingui/macro';
import Skeleton from '@mui/material/Skeleton';

export type StripePriceProps = {
  stripePrice?: StripePriceType | null;
  isLoading?: boolean;
};

function getInterval(interval?: StripePriceType['interval']) {
  switch (interval) {
    case 'day':
      return <Trans id="payment.interval.day">day</Trans>;
    case 'week':
      return <Trans id="payment.interval.week">week</Trans>;
    case 'month':
      return <Trans id="payment.interval.month">month</Trans>;
    case 'year':
      return <Trans id="payment.interval.year">year</Trans>;
  }

  return <Trans id="payment.interval.oneTime">One Time</Trans>;
}

export function StripePrice({ stripePrice, isLoading }: StripePriceProps) {
  const formatCurrency = useFormatCurrency();

  const formattedPrice = formatCurrency(
    (stripePrice?.amount ?? 0) / 100,
    stripePrice?.currency
  );

  const interval = getInterval(stripePrice?.interval);

  return isLoading ? (
    <Skeleton variant="text" sx={{ maxWidth: 120, width: '100%' }} />
  ) : (
    <>
      {formattedPrice} / {interval}
    </>
  );
}
