import { useGetStripeScheduledSubscription } from '@/api/payments/client';
import { StripePrice } from '@/entitlements/components/stripe-price';
import { useFormatCurrency } from '@/hooks/use-format-currency';
import { Trans } from '@lingui/macro';
import Typography from '@mui/material/Typography';
import dayjs from 'dayjs';

type ScheduledSubscriptionInfoProps = {
  scheduleId: string;
};

export function ScheduledSubscriptionInfo({
  scheduleId
}: ScheduledSubscriptionInfoProps) {
  const formatCurrency = useFormatCurrency();
  const { data } = useGetStripeScheduledSubscription(scheduleId);

  if (!data) return null;

  const productName = data.item.name;
  const price = <StripePrice stripePrice={data.item} />;
  const startDate = dayjs.utc(data.periodStart).tz().format('MMM D, YYYY');

  return (
    <Typography variant="body2">
      <Trans id="settings.membership-and-billing.scheduledSubscription">
        Your membership will change to{' '}
        <strong>
          {productName} ({price})
        </strong>{' '}
        at the end of current billing cycle <strong>{startDate}</strong>
      </Trans>
    </Typography>
  );
}
