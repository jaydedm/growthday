import { HighestStreakCount } from './highest-streak-count';
import { FireIcon } from '@/assets/icons/dashboard/fire-icon';
import { Trans } from '@lingui/macro';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Suspense } from 'react';

export function LeaderboardHighestStreakCard({ month }: { month: string }) {
  return (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Stack mb={1} alignItems="center" spacing={0.25}>
          <Typography minWidth={20} variant="h5" fontWeight={600}>
            <Suspense fallback={<Skeleton />}>
              <HighestStreakCount month={month} />
            </Suspense>
          </Typography>
          <FireIcon fontSize="small" />
        </Stack>
        <Typography lineHeight={1.3} variant="h6">
          <Trans id="leaderboard.streaks.highest">
            Highest Streak
            <br />
            This Month
          </Trans>
        </Typography>
      </CardContent>
    </Card>
  );
}
