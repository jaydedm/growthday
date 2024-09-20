import { GrowthCoinIcon } from '@/assets/icons/growth-coins/growth-coin';
import dayjs from 'dayjs';
import { MonthCoinsCount } from './month-coins-count';
import { Trans } from '@lingui/macro';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Suspense } from 'react';

export function LeaderboardMonthCoinsCard({ month }: { month: string }) {
  return (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Typography fontWeight={500}>
          <Trans id="leaderboard.coins.thisMonth">This Month</Trans>
        </Typography>
        <Typography mb={2} color="text.secondary">
          {dayjs(month, 'YYYY-MM').format('MMM YYYY')}
        </Typography>
        <Stack alignItems="center">
          <GrowthCoinIcon fontSize="small" />
          <Typography minWidth={20} variant="h5" fontWeight={600}>
            <Suspense fallback={<Skeleton />}>
              <MonthCoinsCount month={month} />
            </Suspense>
          </Typography>
        </Stack>
      </CardContent>
    </Card>
  );
}
