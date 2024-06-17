'use client';

import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { LifescoreCard } from './components/lifescore-card';
import { useTheme } from '@mui/material';
import useMediaQuery from '@mui/material/useMediaQuery';
import { pageContainerStyles, pageTitleStyles } from './styles';
import {
  useDailyScoreData,
  useMonthlyScoreData,
  useWeeklyScoreData,
} from './api/read';
import { lifescoreTypeLabels } from './assessments/constants/labels';

export default function LifeScoresPage() {
  const muiTheme = useTheme();
  const belowLgBreakpoint = useMediaQuery(muiTheme.breakpoints.down('lg'));

  const { data: dailyScoreData, isLoading: dailyScoreIsLoading } =
    useDailyScoreData();
  const { data: weeklyScoreData, isLoading: weeklyScoreIsLoading } =
    useWeeklyScoreData();
  const { data: monthlyScoreData, isLoading: monthlyScoreIsLoading } =
    useMonthlyScoreData();

  return (
    <Box sx={pageContainerStyles}>
      <Typography
        data-testid="life-scores-title"
        variant="h1"
        sx={pageTitleStyles}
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
          lifescoreType="daily"
          Header={lifescoreTypeLabels.daily}
          PastTimeText={<Trans id="life-scores.daily.time">PAST 30 DAYS</Trans>}
          assessmentPageLink="/life-scores/assessments/daily"
          loading={dailyScoreIsLoading}
          scorePercentage={dailyScoreData?.averageScore! || 0}
          scoreAmount={dailyScoreData?.scoreAmount!}
        />

        <LifescoreCard
          lifescoreType="weekly"
          Header={lifescoreTypeLabels.weekly}
          PastTimeText={
            <Trans id="life-scores.weekly.time">PAST 60 DAYS</Trans>
          }
          assessmentPageLink="/life-scores/assessments/weekly"
          loading={weeklyScoreIsLoading}
          scorePercentage={weeklyScoreData?.averageScore! || 0}
          scoreAmount={weeklyScoreData?.scoreAmount!}
        />

        <LifescoreCard
          lifescoreType="monthly"
          Header={lifescoreTypeLabels.monthly}
          PastTimeText={
            <Trans id="life-scores.monthly.time">PAST 6 MONTHS</Trans>
          }
          assessmentPageLink="/life-scores/assessments/monthly"
          loading={monthlyScoreIsLoading}
          scorePercentage={monthlyScoreData?.averageScore! || 0}
          scoreAmount={monthlyScoreData?.scoreAmount!}
        />
      </Box>
    </Box>
  );
}
