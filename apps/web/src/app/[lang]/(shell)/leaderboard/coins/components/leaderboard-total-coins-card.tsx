import { UserSinceMonth } from './user-since-month';
import { TotalCoinsCount } from './total-coins-count';
import { GrowthCoinIcon } from '@/assets/icons/growth-coins/growth-coin';
import { Trans } from '@lingui/macro';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Suspense } from 'react';

export function LeaderboardTotalCoinsCard() {
  return (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Typography fontWeight={500}>
          <Trans id="leaderboard.coins.totalCoins">Total Coins</Trans>
        </Typography>
        <Typography mb={2} color="text.secondary">
          <Suspense fallback={<Skeleton />}>
            <Trans id="leaderboard.coins.since">
              Since <UserSinceMonth />
            </Trans>
          </Suspense>
        </Typography>
        <Stack alignItems="center">
          <GrowthCoinIcon fontSize="small" />
          <Typography minWidth={20} variant="h5" fontWeight={600}>
            <Suspense fallback={<Skeleton />}>
              <TotalCoinsCount />
            </Suspense>
          </Typography>
        </Stack>
      </CardContent>
    </Card>
  );
}
