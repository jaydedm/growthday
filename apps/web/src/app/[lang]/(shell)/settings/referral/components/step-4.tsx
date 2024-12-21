'use client';

import { TransactionTable } from './transaction-table';
import { TransactionSummary } from './transaction-summary';
import {
  useGetReferralEarningsSummary,
  useGetReferralProfile
} from '../api/get';
import { Trans } from '@lingui/macro';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

export function ReferralStep4() {
  const { data: summary, isPending } = useGetReferralEarningsSummary();
  const { data: referralProfile } = useGetReferralProfile();

  const paypalEmail = referralProfile?.paypalEmail;

  return (
    <Stack spacing={2} direction="column">
      <Typography color="secondary.main" variant="body2" fontWeight="bold">
        <Trans id="referral.step4.title">Step 4</Trans>
      </Typography>
      <Card>
        <CardContent>
          <Stack mb={3} spacing={3} direction="column">
            <Typography textAlign="center" variant="h6" fontWeight="normal">
              <Trans id="referral.step4.contentTitle">
                Track the number of people who signed up for GrowthDay with your
                link and get paid!
              </Trans>
            </Typography>
          </Stack>
          <TransactionSummary summary={summary} />
          <Stack direction="column">
            <Stack
              direction={{ xs: 'column', md: 'row' }}
              alignItems={{ xs: 'flex-start', md: 'center' }}
              justifyContent="space-between"
            >
              <Typography variant="body2" fontWeight="bold">
                <Trans id="referral.step4.paidRewards">Paid rewards</Trans>
              </Typography>
              <Typography
                variant="body2"
                color="text.secondary"
                fontStyle="italic"
              >
                <Trans id="referral.step4.paidTo">
                  Paid to PayPal {paypalEmail}
                </Trans>
              </Typography>
            </Stack>
            <TransactionTable
              isLoading={isPending}
              transactions={summary?.transactions}
            />
          </Stack>
        </CardContent>
      </Card>
    </Stack>
  );
}
