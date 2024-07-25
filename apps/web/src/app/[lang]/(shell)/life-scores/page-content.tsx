'use client';

import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { LifescoreCard } from './components/lifescore-card';
import { pageContainerStyles, pageTitleStyles } from './styles';
import { useLifescoreHistory } from './api/read';
import { lifescoreTypeLabels } from './assessments/constants/labels';
import { SocialShareButton } from '@/components/social-share/social-share-button';
import { useLingui } from '@lingui/react';

export function LifeScoresPageContent() {
  const { i18n } = useLingui();

  const daysWorthOfDailyLifescoresToRetrieve = 30;

  const { data: dailyLifescores, isLoading: dailyLifescoresIsLoading } =
    useLifescoreHistory('daily', daysWorthOfDailyLifescoresToRetrieve);

  const mostRecentDailyLifescore =
    dailyLifescores?.[dailyLifescores?.length - 1];

  const daysWorthOfWholeLifeLifescoresToRetrieve = 30 * 6;

  const { data: wholeLifeLifescores, isLoading: wholeLifeLifescoresIsLoading } =
    useLifescoreHistory('monthly', daysWorthOfWholeLifeLifescoresToRetrieve);

  const mostRecentWholeLifeLifescore =
    wholeLifeLifescores?.[wholeLifeLifescores?.length - 1];

  return (
    <Box sx={pageContainerStyles}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
        <Typography
          data-testid="life-scores-title"
          variant="h1"
          sx={pageTitleStyles}
        >
          <Trans id="life-scores.title">Life Scores</Trans>
        </Typography>

        <SocialShareButton
          isIconButton={false}
          title={i18n.t('life-scores.page-title')}
          description={i18n.t('life-scores.page-description')}
        />
      </Box>

      <Box
        sx={{
          display: 'flex',
          gap: '1rem',
          flexDirection: 'column',
          justifyContent: 'space-between',
          paddingTop: '2rem'
        }}
      >
        <LifescoreCard
          lifescores={dailyLifescores}
          lifescoreType="daily"
          Header={lifescoreTypeLabels.daily}
          PastTimeText={<Trans id="life-scores.daily.time">PAST 30 DAYS</Trans>}
          assessmentPageLink="/life-scores/assessments/daily"
          loading={dailyLifescoresIsLoading}
          mostRecentLifescoreAveragePercentage={
            mostRecentDailyLifescore?.averageScorePercentage || 0
          }
          scoreAmount={dailyLifescores?.length || 0}
        />

        <LifescoreCard
          lifescores={wholeLifeLifescores}
          lifescoreType="monthly"
          Header={lifescoreTypeLabels.monthly}
          PastTimeText={
            <Trans id="life-scores.monthly.time">PAST 6 MONTHS</Trans>
          }
          assessmentPageLink="/life-scores/assessments/monthly"
          loading={wholeLifeLifescoresIsLoading}
          mostRecentLifescoreAveragePercentage={
            mostRecentWholeLifeLifescore?.averageScorePercentage || 0
          }
          scoreAmount={wholeLifeLifescores?.length || 0}
        />
      </Box>
    </Box>
  );
}
