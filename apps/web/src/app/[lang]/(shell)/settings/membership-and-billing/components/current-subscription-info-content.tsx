'use client';

import { listStripeSubscriptionsQuery } from '@/api/payments/list';
import { StripeSubscription } from '@/api/payments/types';
import { getFilteredSubscription } from '../utils';
import { ReactNode } from 'react';
import { IntervalPayment } from './interval-payment';
import { useFormatCurrency } from '@/hooks/use-format-currency';
import { useGraphqlClient } from '@/libs/amplify/client';
import { authStore } from '@/stores/auth-store';
import { Trans } from '@lingui/macro';
import { Box } from '@mui/material';
import Typography from '@mui/material/Typography';
import { useSuspenseQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';

type RenderSubscriptionInfoProps = {
  title: ReactNode;
  amount?: number;
  currency?: string;
  interval?: NonNullable<StripeSubscription['lineItems'][number]>['interval'];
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
  const userId = authStore.useTracked.userId() ?? '';
  const graphqlClient = useGraphqlClient();

  const { data } = useSuspenseQuery(
    listStripeSubscriptionsQuery(graphqlClient, userId)
  );

  const { subscription: activeSubscription, item: activeLineItem } =
    getFilteredSubscription(data);

  if (activeSubscription && activeLineItem) {
    const isTrial = activeSubscription.status === 'trialing';
    const isCanceled = !!activeSubscription.canceledAt;

    return (
      <RenderSubscriptionInfo
        title={activeLineItem.productName}
        amount={activeLineItem.amount}
        currency={activeLineItem.currency}
        interval={activeLineItem.interval}
        isTrial={isTrial}
        isCanceled={isCanceled}
        date={
          isTrial ? activeSubscription.trialEnd : activeSubscription.periodEnd
        }
      />
    );
  }

  const { subscription: expiredSubscription, item: expiredLineItem } =
    getFilteredSubscription(data, ['canceled']);

  if (expiredSubscription && expiredLineItem) {
    return (
      <RenderSubscriptionInfo
        title={expiredLineItem.productName}
        amount={expiredLineItem.amount}
        currency={expiredLineItem.currency}
        interval={expiredLineItem.interval}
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
