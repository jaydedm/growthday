import { Trans } from '@lingui/macro';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

export function LeaderboardCoinMessageCard({ month }: { month: string }) {
  return (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Typography variant="body2">
          <Trans id="leaderboard.coins.message">
            <Typography variant="inherit" component="span" fontWeight={600}>
              To receive Coins in GrowthDay, just complete journal entries,
              challenges, and courses. You also receive a coin for attending our
              official workshops.
            </Typography>{' '}
            These coins are important because they can become tie-breakers for
            Streak rewards and gifts.
          </Trans>
        </Typography>
      </CardContent>
    </Card>
  );
}
