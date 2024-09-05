'use client';

import { useLifescoreHistory } from '../api/read';
import { LifescoreGauge } from './lifescore-gauge';
import Link from '@mui/material/Link';
import { Plural } from '@lingui/macro';
import { ChevronRight } from '@mui/icons-material';
import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import React, { useMemo } from 'react';
import Skeleton from '@mui/material/Skeleton';
import {
  LifescoreType,
  lifescoreDayRanges,
  lifescorePastHistoryLabels
} from '../assessments/constants/labels';
import LifescoreHistoryGraph from '../assessments/history/graph';
import ArrowDropUpIcon from '@mui/icons-material/ArrowDropUp';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import { getLifescoresAverage } from '../get-lifescores-average';
import Stack, { StackProps } from '@mui/material/Stack';

export type LifescoreHistoryCardProps = StackProps & {
  lifescoreType: LifescoreType;
};

export function LifescoreHistoryCard({
  lifescoreType,
  ...props
}: LifescoreHistoryCardProps) {
  const { data: lifescores, isLoading } = useLifescoreHistory(
    lifescoreType,
    lifescoreDayRanges[lifescoreType]
  );
  const scoreAmount = lifescores?.length || 0;

  const trackHistoryVisit = () => {
    if (window.analytics) {
      window.analytics.track('Click', {
        lifescoreType,
        element_id: 'lifescore-history-link',
        type: 'LINK'
      });
    }
  };

  const lifescoresAverage = useMemo(() => {
    if (!lifescores) return 0;

    return getLifescoresAverage(lifescores, 'all', lifescoreType);
  }, [lifescores, lifescoreType]);

  const mostRecentLifescorePercentChange = useMemo(() => {
    if (!lifescores) return;

    const mostRecentLifescore = lifescores[lifescores.length - 1];
    const previousLifescore = mostRecentLifescore?.previousLifescore;

    if (!previousLifescore) return;

    const percentDifference = Math.round(
      ((mostRecentLifescore.averageScorePercentage -
        previousLifescore.averageScorePercentage) /
        previousLifescore.averageScorePercentage) *
        100
    );

    return (
      <Typography
        fontWeight={700}
        variant="caption"
        color={percentDifference >= 0 ? 'success.dark' : 'error.dark'}
        pl={1}
      >
        {percentDifference}%
        {percentDifference >= 0 && (
          <ArrowDropUpIcon sx={{ ml: -0.5 }} color="inherit" />
        )}
        {percentDifference < 0 && (
          <ArrowDropDownIcon sx={{ ml: -0.5 }} color="inherit" />
        )}
      </Typography>
    );
  }, [lifescores]);

  return (
    <Stack
      direction={{ xs: 'column', md: 'row' }}
      alignItems={{ xs: 'flex-start', md: 'center' }}
      spacing={2}
      p={2}
      {...props}
    >
      <Stack alignItems="center" spacing={3}>
        <Stack direction="column" alignItems="center" justifyContent="center">
          {isLoading ? (
            <>
              <Skeleton variant="circular" width={80} height={80} />
              <Typography variant="caption">
                <Skeleton width={40} variant="text" />
              </Typography>
            </>
          ) : (
            <>
              <LifescoreGauge value={lifescoresAverage ?? 0} />
              {mostRecentLifescorePercentChange}
            </>
          )}
        </Stack>
        <Stack direction="column" spacing={0}>
          <Typography
            variant="subtitle2"
            color="text.secondary"
            sx={{ textWrap: 'nowrap' }}
          >
            {lifescorePastHistoryLabels[lifescoreType]}
          </Typography>
          <Typography fontSize="120%" variant="body1" fontWeight={600}>
            {isLoading ? (
              <Skeleton width={80} />
            ) : (
              <Plural
                id="life-scores.card.score.text"
                value={Number(scoreAmount)}
                one="1 Score"
                other="# Scores"
              />
            )}
          </Typography>
          <Link
            mt={1}
            id="lifescore-history-link"
            data-testid="lifescore-history-link"
            href={`/life-scores/assessments/history?initialLifescoreType=${lifescoreType}`}
            color="text.primary"
            onClick={trackHistoryVisit}
            fontWeight="normal"
            sx={{ textWrap: 'nowrap' }}
          >
            <Trans id="life-scores.card.history.link">View History</Trans>
            <ChevronRight />
          </Link>
        </Stack>
      </Stack>
      <Box flex={1} width={{ xs: '100%', md: 'auto' }}>
        <LifescoreHistoryGraph
          lifescores={lifescores}
          lifescoresIsLoading={isLoading}
          lifescoresFailedToLoad={false}
          containerStyles={() => ({ background: 'none', padding: 0 })}
          chartContainerStyles={(theme) => ({
            height: '14rem',
            margin: {
              xs: '-2rem -3rem -2rem -1rem',
              md: '-2rem -3rem -2rem 0'
            }
          })}
          chartStyles={() => ({ top: 0 })}
        />
      </Box>
    </Stack>
  );
}
