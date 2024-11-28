'use client';

import { useStreamingUserSubscriptions } from '@/api/payments/client';
import { StripeSubscription } from '@/api/payments/types';
import { ReactNode } from 'react';
import { IntervalPayment } from './interval-payment';
import { useFormatCurrency } from '@/hooks/use-format-currency';
import { Trans } from '@lingui/macro';
import { Box } from '@mui/material';
import Typography from '@mui/material/Typography';
import dayjs from 'dayjs';

type RenderSubscriptionInfoProps = {
  title: ReactNode;
  amount?: number;
  currency?: string;
  interval?: NonNullable<StripeSubscription['item']>['interval'];
  isExpired?: boolean;
  isTrial?: boolean;
  isCanceled?: boolean;
  date?: dayjs.ConfigType;
};

function RenderSubscriptionInfo({
  title,
  amount,
  currency,
  interval,
  isExpired,
  isTrial,
  isCanceled,
  date
}: RenderSubscriptionInfoProps) {
  const formatCurrency = useFormatCurrency();

  return (
    <Box
      display="flex"
      alignItems="center"
      justifyContent="space-between"
      flexWrap="wrap"
      bgcolor="background.default"
      borderRadius={1}
      padding={2}
      gap={{ xs: 1, sm: 2, md: 3 }}
    >
      <Box>
        <Typography gutterBottom variant="body2" color="text.secondary">
          {isExpired ? (
            <Trans id="settings.membership-and-billing.expiredSubscription">
              Expired
            </Trans>
          ) : (
            <Trans id="settings.membership-and-billing.subscription">
              Subscription
            </Trans>
          )}
        </Typography>
        <Typography variant="h5" fontWeight={600}>
          {title}
        </Typography>
      </Box>
      {!!amount && (
        <Box>
          <Typography
            whiteSpace="nowrap"
            gutterBottom
            variant="body2"
            color="text.secondary"
          >
            <IntervalPayment interval={interval} />
          </Typography>
          <Typography variant="h5" fontWeight={600}>
            {formatCurrency(amount / 100, currency)}
          </Typography>
        </Box>
      )}
      {date && (
        <Box minWidth="33%">
          <Typography gutterBottom variant="body2" color="text.secondary">
            {isExpired ? (
              <Trans id="settings.membership-and-billing.expiredOn">
                Expired On
              </Trans>
            ) : isCanceled ? (
              <Trans id="settings.membership-and-billing.expiresOn">
                Expires On
              </Trans>
            ) : isTrial ? (
              <Trans id="settings.membership-and-billing.trialEnds">
                Trial Ends
              </Trans>
            ) : (
              <Trans id="settings.membership-and-billing.nextPaymentDue">
                Next Payment Due
              </Trans>
            )}
          </Typography>
          <Typography variant="h5" fontWeight={600}>
            {dayjs.tz(date).format('MMM DD, YYYY')}
          </Typography>
        </Box>
      )}
    </Box>
  );
}

export function CurrentSubscriptionInfoContent() {
  const { membershipSubscription, expiredSubscription } =
    useStreamingUserSubscriptions();

  if (membershipSubscription) {
    const isTrial = membershipSubscription.status === 'trialing';
    const isCanceled = !!membershipSubscription.canceledAt;
    const item = membershipSubscription.item;

    return (
      <RenderSubscriptionInfo
        title={item.name}
        amount={item.amount}
        currency={item.currency}
        interval={item.interval}
        isTrial={isTrial}
        isCanceled={isCanceled}
        date={
          isTrial
            ? membershipSubscription.trialEnd
            : membershipSubscription.periodEnd
        }
      />
    );
  }

  if (expiredSubscription) {
    const item = expiredSubscription.item;
    return (
      <RenderSubscriptionInfo
        title={item.name}
        amount={item.amount}
        currency={item.currency}
        interval={item.interval}
        isExpired
        date={expiredSubscription.endedAt}
      />
    );
  }

  return (
    <RenderSubscriptionInfo
      title={
        <Trans id="settings.membership-and-billing.noSubscription">
          No Subscription
        </Trans>
      }
    />
  );
}
