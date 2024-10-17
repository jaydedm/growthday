import Skeleton from '@mui/material/Skeleton';
import { Suspense } from 'react';
import { Leads } from './stats/leads';
import { Trans } from '@lingui/macro';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import Grid from '@mui/material/Unstable_Grid2';
import { PaidSubscribers } from './stats/paid-subscribers';
import { NextPayout } from './stats/next-payout';
import { PayoutDate } from './stats/payout-date';
import { Clicks } from './stats/clicks';

export function AmbassadorStats({
  month,
  startDate
}: {
  month: string;
  startDate: string;
}) {
  return (
    <>
      <Grid mb={-2} xs={12}>
        <Typography gutterBottom variant="h6" fontWeight={600}>
          <Trans id="leaderboard.ambassador.thisMonth">This Month</Trans>
        </Typography>
      </Grid>
      <Grid xs={12} sm={4} lg={12 / 5}>
        <Paper sx={{ p: 2 }}>
          <Typography gutterBottom variant="h6" fontWeight={600}>
            <Suspense fallback={<Skeleton />}>
              <Clicks startDate={startDate} />
            </Suspense>
          </Typography>
          <Typography color="text.secondary" variant="body2">
            <Trans id="leaderboard.ambassador.clicks">Clicks</Trans>
          </Typography>
        </Paper>
      </Grid>
      <Grid xs={12} sm={4} lg={12 / 5}>
        <Paper sx={{ p: 2 }}>
          <Typography gutterBottom variant="h6" fontWeight={600}>
            <Suspense fallback={<Skeleton />}>
              <Leads month={month} />
            </Suspense>
          </Typography>
          <Typography color="text.secondary" variant="body2">
            <Trans id="leaderboard.ambassador.leads">Leads</Trans>
          </Typography>
        </Paper>
      </Grid>
      <Grid xs={12} sm={4} lg={12 / 5}>
        <Paper sx={{ p: 2 }}>
          <Typography gutterBottom variant="h6" fontWeight={600}>
            <Suspense fallback={<Skeleton />}>
              <PaidSubscribers month={month} />
            </Suspense>
          </Typography>
          <Typography color="text.secondary" variant="body2">
            <Trans id="leaderboard.ambassador.paidSubscribers">
              Paid Subscribers
            </Trans>
          </Typography>
        </Paper>
      </Grid>
      <Grid xs={12} sm={4} lg={12 / 5}>
        <Paper sx={{ p: 2 }}>
          <Typography gutterBottom variant="h6" fontWeight={600}>
            <Suspense fallback={<Skeleton />}>
              <NextPayout startDate={startDate} />
            </Suspense>
          </Typography>
          <Typography color="text.secondary" variant="body2">
            <Trans id="leaderboard.ambassador.nextPayout">Next Payout</Trans>
          </Typography>
        </Paper>
      </Grid>
      <Grid xs={12} sm={4} lg={12 / 5}>
        <Paper sx={{ p: 2 }}>
          <Typography gutterBottom variant="h6" fontWeight={600}>
            <Suspense fallback={<Skeleton />}>
              <PayoutDate startDate={startDate} />
            </Suspense>
          </Typography>
          <Typography color="text.secondary" variant="body2">
            <Trans id="leaderboard.ambassador.payoutDate">Payout Date</Trans>
          </Typography>
        </Paper>
      </Grid>
    </>
  );
}
