import { HighestStreakCount } from '@/app/[lang]/(shell)/leaderboard/streaks/components/highest-streak-count';
import { Trans } from '@lingui/macro';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import IconButton from '@mui/material/IconButton';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import CardActionArea from '@mui/material/CardActionArea';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Suspense } from 'react';
import Skeleton from '@mui/material/Skeleton';
import { FireIcon } from '@/assets/icons/dashboard/fire-icon';

export function DashboardStreakCard({ month }: { month: string }) {
  return (
    <Card>
      <CardActionArea href="/leaderboard/streaks">
        <CardHeader
          titleTypographyProps={{ variant: 'h6', fontWeight: 600 }}
          title={
            <Trans id="dashboard.streakCard.title">
              Streaks and Leaderboard
            </Trans>
          }
          action={
            <IconButton color="primary">
              <ArrowForwardIcon />
            </IconButton>
          }
          sx={{ pb: 1 }}
        />
        <CardContent sx={{ pt: 1 }}>
          <Stack spacing={2} alignItems="center">
            <Stack
              spacing={0.5}
              sx={{
                backgroundColor: 'action.hover',
                borderRadius: 1,
                px: 1.25,
                py: 0.75
              }}
              alignItems="center"
            >
              <Typography variant="h5" fontWeight={500}>
                <Suspense fallback={<Skeleton width={16} />}>
                  <HighestStreakCount month={month} />
                </Suspense>
              </Typography>
              <FireIcon />
            </Stack>
            <Box>
              <Typography fontWeight={500}>
                <Trans id="dashboard.streakCard.highestStreak">
                  Highest Streak This Month
                </Trans>
              </Typography>
              <Typography variant="body2" color="text.secondary">
                <Trans id="dashboard.streakCard.completeTasks">
                  Complete your next daily growth streak!
                </Trans>
              </Typography>
            </Box>
          </Stack>
        </CardContent>
        <FireIcon
          sx={{
            fontSize: 128,
            transform: 'scaleX(-1)',
            opacity: 0.12,
            position: 'absolute',
            right: -24,
            bottom: -56,
            pointerEvents: 'none'
          }}
        />
      </CardActionArea>
    </Card>
  );
}
