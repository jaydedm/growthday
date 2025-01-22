'use client';

import {
  useStreamingMembershipSubscription,
  useStreamingUserSubscriptions,
  useStreamProductById
} from '@/api/payments/client';
import { StripeSubscription } from '@/api/payments/types';
import Button from '@mui/material/Button';
import { CurrentSubscriptionSkeleton } from './current-subscription-skeleton';
import { useStreamGetSubscriberInfo } from '@/entitlements/api/get';
import { Suspense } from 'react';
import { ScheduledSubscriptionInfo } from './scheduled-subscription-info';
import {
  getExternalSubscriptionInfo,
  getSubscriptionNameByEntitlement,
  getSubscriptionStatus
} from '../utils/subscription';
import { IntervalPayment } from './interval-payment';
import { useFormatCurrency } from '@/hooks/use-format-currency';
import { Trans } from '@lingui/macro';
import { Box } from '@mui/material';
import Typography from '@mui/material/Typography';
import dayjs from 'dayjs';
import OpenInNewOutlinedIcon from '@mui/icons-material/OpenInNewOutlined';

type RenderSubscriptionInfoProps = {
  subscription?: StripeSubscription;
};

function RenderSubscriptionInfo({ subscription }: RenderSubscriptionInfoProps) {
  const formatCurrency = useFormatCurrency();

  if (!subscription) {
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
            <Trans id="settings.membership-and-billing.subscription">
              Subscription
            </Trans>
          </Typography>
          <Typography variant="h5" fontWeight={600}>
            <Trans id="settings.membership-and-billing.noSubscription">
              No Subscription
            </Trans>
          </Typography>
        </Box>
      </Box>
    );
  }

  const { date, dateLabel, isExpired } = getSubscriptionStatus(subscription);
  const item = subscription.item;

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
          {item.name}
        </Typography>
      </Box>
      {!!item.amount && (
        <Box>
          <Typography
            whiteSpace="nowrap"
            gutterBottom
            variant="body2"
            color="text.secondary"
          >
            <IntervalPayment interval={item.interval} />
          </Typography>
          <Typography variant="h5" fontWeight={600}>
            {formatCurrency(item.amount / 100, item.currency)}
          </Typography>
        </Box>
      )}
      {date && (
        <Box minWidth="33%">
          <Typography gutterBottom variant="body2" color="text.secondary">
            {dateLabel}
          </Typography>
          <Typography variant="h5" fontWeight={600}>
            {dayjs.utc(date).tz().format('MMM DD, YYYY')}
          </Typography>
        </Box>
      )}
    </Box>
  );
}

type RenderExternalSubscriptionInfoProps = {
  externalSubscription: NonNullable<
    ReturnType<typeof getExternalSubscriptionInfo>
  >;
};

function RenderExternalSubscriptionInfo({
  externalSubscription
}: RenderExternalSubscriptionInfoProps) {
  const { data: product } = useStreamProductById(
    externalSubscription.productId ?? '',
    externalSubscription.store
  );

  return (
    <Box
      display="flex"
      alignItems="flex-start"
      justifyContent="space-between"
      flexWrap="wrap"
      bgcolor="background.default"
      borderRadius={1}
      padding={2}
      gap={{ xs: 1, sm: 2, md: 3 }}
    >
      <Box>
        <Typography gutterBottom variant="body2" color="text.secondary">
          <Trans id="settings.membership-and-billing.subscription">
            Subscription
          </Trans>
        </Typography>
        <Typography variant="h5" fontWeight={600}>
          {product?.name ||
            getSubscriptionNameByEntitlement(externalSubscription.entitlement)}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          <Trans id="settings.membership-and-billing.managedExternally">
            This subscription is managed externally
          </Trans>
        </Typography>
      </Box>
      {externalSubscription.periodEnd && (
        <Box minWidth="33%">
          <Typography gutterBottom variant="body2" color="text.secondary">
            <Trans id="settings.membership-and-billing.renewsOrExpiresOn">
              Renews/Expires On
            </Trans>
          </Typography>
          <Typography variant="h5" fontWeight={600}>
            {dayjs
              .utc(externalSubscription.periodEnd)
              .tz()
              .format('MMM DD, YYYY')}
          </Typography>
        </Box>
      )}
      {externalSubscription.managementUrl && (
        <Box alignSelf="center">
          <Button
            variant="outlined"
            endIcon={<OpenInNewOutlinedIcon />}
            href={externalSubscription.managementUrl}
          >
            <Trans id="settings.membership-and-billing.manageExternalSubscription">
              Manage
            </Trans>
          </Button>
        </Box>
      )}
    </Box>
  );
}

export function CurrentSubscriptionInfoContent() {
  const {
    expired: { subscriptions: expiredSubscriptions }
  } = useStreamingUserSubscriptions();
  const { data: subscriberInfo } = useStreamGetSubscriberInfo();
  const membershipSubscription = useStreamingMembershipSubscription();

  if (membershipSubscription) {
    return (
      <>
        <RenderSubscriptionInfo subscription={membershipSubscription} />
        {membershipSubscription.scheduleId && (
          <ScheduledSubscriptionInfo
            scheduleId={membershipSubscription.scheduleId}
          />
        )}
      </>
    );
  }

  const externalSubscription = getExternalSubscriptionInfo(subscriberInfo);

  if (externalSubscription) {
    return (
      <Suspense fallback={<CurrentSubscriptionSkeleton />}>
        <RenderExternalSubscriptionInfo
          externalSubscription={externalSubscription}
        />
      </Suspense>
    );
  }

  const expiredSubscription = expiredSubscriptions[0];

  if (expiredSubscription) {
    return <RenderSubscriptionInfo subscription={expiredSubscription} />;
  }

  return <RenderSubscriptionInfo />;
}
