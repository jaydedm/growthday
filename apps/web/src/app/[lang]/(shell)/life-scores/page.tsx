'use client';

import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { LifescoreCard } from './components/lifescore-card';
import { useTheme } from '@mui/material';
import useMediaQuery from '@mui/material/useMediaQuery';

export default function LifeScoresPage() {
  const muiTheme = useTheme();
  const belowLgBreakpoint = useMediaQuery(muiTheme.breakpoints.down('lg'));

  return (
    <Box
      sx={{
        padding: '2rem 8rem',
      }}
    >
      <Typography
        data-testid="life-scores-title"
        variant="h2"
        component="h1"
        sx={{ fontSize: '2rem', fontWeight: 600 }}
      >
        <Trans id="life-scores.title">Life Scores</Trans>
      </Typography>

      <Box
        sx={{
          display: 'flex',
          gap: '1rem',
          flexDirection: belowLgBreakpoint ? 'column' : 'row',
          justifyContent: 'space-between',
          paddingTop: '2rem',
        }}
      >
        <LifescoreCard
          Header={<Trans id="life-scores.daily.title">Daily Habits</Trans>}
          PastTimeText={<Trans id="life-scores.daily.time">PAST 30 DAYS</Trans>}
        />

        <LifescoreCard
          Header={<Trans id="life-scores.weekly.title">Weekly Review</Trans>}
          PastTimeText={
            <Trans id="life-scores.weekly.time">PAST 60 DAYS</Trans>
          }
        />

        <LifescoreCard
          Header={
            <Trans id="life-scores.monthly.title">
              Monthly Whole Life Habits
            </Trans>
          }
          PastTimeText={
            <Trans id="life-scores.monthly.time">PAST 6 MONTHS</Trans>
          }
        />
      </Box>
    </Box>
  );
}
