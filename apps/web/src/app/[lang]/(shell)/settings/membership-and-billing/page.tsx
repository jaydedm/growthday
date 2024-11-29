import { getCurrentUserServer } from '@/actions/get-current-user-server';
import { getPaymentMethodQuery } from '@/api/payments/get';
import {
  listStripeSubscriptionsQuery,
  listStripeTransactionsQuery
} from '@/api/payments/list';
import { SubscriptionUpgradeButton } from '@/entitlements/components/subscription-upgrade-button';
import { AllPurchases } from './components/all-purchases';
import { MembershipCancellation } from './components/membership-cancellation';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { PurchaseHistory } from './components/purchase-history';
import { getServerGraphqlClient } from '@/libs/amplify/server';
import { getServerQueryClient } from '@/libs/react-query/server';
import { CreditCardInfo } from './components/credit-card-info';
import { CurrentSubscriptionInfo } from './components/current-subscription-info';
import { getI18nServer } from '@/i18n/server/i18n-server';
import { PageProps } from '@/types';
import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Link from '@mui/material/Link';
import { streamListGiftRecipients } from '../gift/api/read-server';
import { GiftRecipients } from './components/gift-recipients';
import { Suspense } from 'react';

export default async function MembershipAndBillingPage({ params }: PageProps) {
  // Set up server i18n instance to use translation
  await getI18nServer(params.lang);
  const user = await getCurrentUserServer();

  const graphqlClient = await getServerGraphqlClient();
  const queryClient = getServerQueryClient();

  const userId = user?.id;
  if (userId) {
    const paymentMethodId = user['custom:stripe_payment_id'];
    const stripeCustomerId = user['custom:stripe_customer_id'];

    if (paymentMethodId) {
      queryClient.prefetchQuery(
        getPaymentMethodQuery(graphqlClient, userId, paymentMethodId)
      );
    }

    queryClient.prefetchQuery(
      listStripeSubscriptionsQuery(graphqlClient, userId, stripeCustomerId)
    );

    queryClient.prefetchInfiniteQuery(
      listStripeTransactionsQuery(graphqlClient, userId, stripeCustomerId)
    );
  }

  await streamListGiftRecipients();

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <Stack direction="column" spacing={4}>
        <Stack direction="column" spacing={2}>
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            alignItems="flex-end"
            justifyContent="space-between"
          >
            <Box>
              <Typography
                data-testid="membership-and-billing-title"
                variant="h5"
                component="h1"
                fontWeight={600}
              >
                <Trans id="settings.membership-and-billing.title">
                  Membership and Billing
                </Trans>
              </Typography>
              <Typography fontWeight={300} variant="body2">
                <Trans id="settings.membership-and-billing.description">
                  For customer support questions, email us anytime at{' '}
                  <Link href="mailto:support@growthday.com">
                    support@growthday.com
                  </Link>
                </Trans>
              </Typography>
            </Box>
            <Suspense>
              <SubscriptionUpgradeButton
                id="change-plan-button"
                parentId="membership-and-billing"
              />
            </Suspense>
          </Stack>
          <CurrentSubscriptionInfo />
        </Stack>
        <AllPurchases />
        <Stack direction="column">
          <Typography variant="h6" component="h3" fontWeight={600}>
            <Trans id="settings.membership-and-billing.creditCardInfoTitle">
              Credit Card Info
            </Trans>
          </Typography>
          <CreditCardInfo />
        </Stack>
        <Stack direction="column">
          <Typography variant="h6" component="h3" fontWeight={600}>
            <Trans id="settings.membership-and-billing.purchaseHistoryTitle">
              Purchase History
            </Trans>
          </Typography>
          <PurchaseHistory />
        </Stack>
        <Suspense>
          <GiftRecipients />
        </Suspense>
        <MembershipCancellation />
      </Stack>
    </HydrationBoundary>
  );
}
