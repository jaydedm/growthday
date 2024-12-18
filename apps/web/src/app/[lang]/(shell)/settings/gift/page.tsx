import { getI18nServer } from '@/i18n/server';
import { getServerQueryClient } from '@/libs/react-query/server';
import { PageProps } from '@/types';
import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { Suspense } from 'react';
import { streamGiftSubscriptionOfferings } from './api/read-server';
import { GiftSubscriptionForm } from './components/gift-subscription-form';
import { GiftSubscriptionHeader } from './components/gift-subscription-header';
import { GiftSubscriptionHeaderLoading } from './components/gift-subscription-header-loading';

export default async function GiftSubscriptionPage({ params }: PageProps) {
  // Set up server side i18n
  await Promise.all([
    getI18nServer(params.lang),
    streamGiftSubscriptionOfferings()
  ]);
  const queryClient = getServerQueryClient();

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <Box mx={{ xs: -2, md: -4 }} mt={{ xs: -2, md: -4 }} mb={4}>
        <Suspense fallback={<GiftSubscriptionHeaderLoading />}>
          <GiftSubscriptionHeader />
        </Suspense>
      </Box>
      <Box>
        <Typography
          data-testid="gift-title"
          variant="h5"
          component="h1"
          textAlign="center"
          gutterBottom
          fontWeight="bold"
        >
          <Trans id="settings.gift-subscription.title">
            Give the gift of{' '}
            <Typography
              color={'secondary'}
              component={'span'}
              variant="inherit"
            >
              personal growth!
            </Typography>
          </Trans>
        </Typography>
        <Typography textAlign="center">
          <Trans id="settings.gift-subscription.description">
            Add your gift recipients email addresses, choose a plan for them,
            write a gift message, then click the Complete Checkout button.
            You&apos;ll give the gift of growth to others, and you&apos;ll also
            be able to cancel or manage these subscriptions after you complete
            purchase.
          </Trans>
        </Typography>
        <Box mt={3}>
          <GiftSubscriptionForm />
        </Box>
      </Box>
    </HydrationBoundary>
  );
}
