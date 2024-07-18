import { ReferralEarningsSummary } from '../types';
import { useFormatCurrency } from '@/hooks/use-format-currency';
import { Trans } from '@lingui/macro';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';
import Grid from '@mui/material/Unstable_Grid2';
import dayjs from 'dayjs';

export type TransactionSummaryProps = {
  summary?: ReferralEarningsSummary | null;
};

export function TransactionSummary({ summary }: TransactionSummaryProps) {
  const formatCurrency = useFormatCurrency();
  return (
    <Grid mb={3} container spacing={[4, 2]}>
      <Grid xs={12} sm={6} md={4}>
        <Typography variant="body2">
          <Trans id="referral.step4.thisMonthsRewards">
            This month&apos;s rewards
          </Trans>
        </Typography>
        <Typography variant="h6">
          {summary ? (
            formatCurrency(summary.currentMonthEarnings)
          ) : (
            <Skeleton />
          )}
        </Typography>
      </Grid>
      <Grid xs={12} sm={6} md={4}>
        <Typography variant="body2">
          <Trans id="referral.step4.totalPaidRewards">Total rewards paid</Trans>
        </Typography>
        <Typography variant="h6">
          {summary ? formatCurrency(summary.totalEarningsPaid) : <Skeleton />}
        </Typography>
      </Grid>
      <Grid xs={12} sm={6} md={4}>
        <Typography variant="body2">
          <Trans id="referral.step4.nextPayout">Next payout</Trans>
        </Typography>
        <Typography variant="h6">
          {summary ? dayjs(summary.nextPayDay).format('Do MMM') : <Skeleton />}
        </Typography>
      </Grid>
      <Grid xs={12} sm={6} md={4}>
        <Typography variant="body2">
          <Trans id="referral.step4.clicks">Clicks</Trans>
        </Typography>
        <Typography variant="h6">
          {summary ? summary.totalVisitorCount || 0 : <Skeleton />}
        </Typography>
      </Grid>
      <Grid xs={12} sm={6} md={4}>
        <Typography variant="body2">
          <Trans id="referral.step4.totalLeads">Total Leads</Trans>
        </Typography>
        <Typography variant="h6">
          {summary ? summary.totalLeadsCount || 0 : <Skeleton />}
        </Typography>
      </Grid>
      <Grid xs={12} sm={6} md={4}>
        <Typography variant="body2">
          <Trans id="referral.step4.paidSubscriber">Paid Subscribers</Trans>
        </Typography>
        <Typography variant="h6">
          {summary ? summary.totalCustomerCount || 0 : <Skeleton />}
        </Typography>
      </Grid>
    </Grid>
  );
}
