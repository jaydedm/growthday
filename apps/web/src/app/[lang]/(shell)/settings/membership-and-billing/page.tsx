import { getCurrentUserServer } from '@/actions/get-current-user-server';
import { getPaymentMethodQuery } from '@/api/payments/get';
import { authStore } from '@/stores/auth-store';
import { PurchaseHistory } from './components/purchase-history';
import { getServerGraphqlClient } from '@/libs/amplify/server';
import { getServerQueryClient } from '@/libs/react-query/server';
import { redirect } from 'next/navigation';
import { CreditCardInfo } from './components/credit-card-info';
import { getI18nServer } from '@/i18n/server/i18n-server';
import { PageProps } from '@/types';
import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Link from '@mui/material/Link';

export default async function MembershipAndBillingPage({ params }: PageProps) {
  // Set up server i18n instance to use translation
  await getI18nServer(params.lang);
  const user = await getCurrentUserServer();

  const graphqlClient = await getServerGraphqlClient();
  const queryClient = getServerQueryClient();

  const userId = user?.id ?? '';
  const paymentMethodId = user?.['custom:stripe_payment_id'];
  queryClient.prefetchQuery(
    getPaymentMethodQuery(graphqlClient, userId, paymentMethodId)
  );

  const frequency = 'Yearly';

  return (
    <Stack direction="column" spacing={4}>
      <Stack direction="column" spacing={2}>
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
      </Stack>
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
    </Stack>
  );
}
