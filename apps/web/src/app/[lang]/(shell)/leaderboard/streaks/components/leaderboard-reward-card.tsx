import { RewardImage } from './reward-image';
import { Trans } from '@lingui/macro';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

export function LeaderboardRewardCard({ month }: { month: string }) {
  return (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Stack
          spacing={{ xs: 1, md: 2 }}
          direction={{ xs: 'column', md: 'row' }}
        >
          <RewardImage />
          <div>
            <Typography fontWeight="bold">
              <Trans id="leaderboard.streaks.incentiveTitle">
                This month&apos;s incentive.
              </Trans>
            </Typography>
            <Typography color="text.secondary">
              <Trans id="leaderboard.streaks.incentiveDescription">
                Earn streaks by completing all the tasks on your dashboard.
                Leaderboard restarts every month. The top 10 will receive
                GrowthDay gifts. If there are ties, we will factor in Coin
                counts to determine the top 10 incentive winners.
              </Trans>
            </Typography>
          </div>
        </Stack>
      </CardContent>
    </Card>
  );
}
