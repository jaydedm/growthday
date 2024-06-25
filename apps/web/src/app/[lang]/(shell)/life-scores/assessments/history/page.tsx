'use client';

import { Box, IconButton, Skeleton, Typography, useTheme } from '@mui/material';
import useMediaQuery from '@mui/material/useMediaQuery';
import LifescoreHistoryGraph from './graph';
import { Trans } from '@lingui/macro';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import {
  dailyLifescoreLabels,
  monthlyLifescoreLabels,
  weeklyLifescoreLabels,
} from '../constants/labels';
import { useRouter } from 'next/navigation';
import { useMemo } from 'react';
import { useLifescoreHistory } from '../../api/read';
import { lifescoresStore } from '@/stores/lifescore-store';
import HistoryFilters from './filters';
import { useLifescoreType } from './useLifescoreType';
import { ScoreActivityCard } from './ScoreActivityCard';

export default function LifescoreHistoryPage() {
  const router = useRouter();
  const muiTheme = useTheme();
  const lifescoreType = useLifescoreType();
  const dayRangeFilter = lifescoresStore.use.dayRangeHistoryFilter();
  const lifescoreDataIsChanging = lifescoresStore.use.lifescoreDataIsChanging();
  const belowLgBreakpoint = useMediaQuery(muiTheme.breakpoints.down('lg'));

  const {
    data: lifescores,
    isError,
    isLoading,
  } = useLifescoreHistory(lifescoreType, dayRangeFilter);

  const lifescoreMetrics = useMemo(() => {
    if (!lifescores) return [];

    let metrics: Record<string, React.ReactNode>;

    if (lifescoreType === "daily") {
      metrics = dailyLifescoreLabels;
    }
    else if (lifescoreType === "weekly") {
      metrics = weeklyLifescoreLabels;
    }
    else {
      metrics = monthlyLifescoreLabels;
    }

    return Object.entries(metrics);
  }, [lifescores, lifescoreType]);

  return (
    <Box sx={{ padding: belowLgBreakpoint ? '2rem 6rem' : '2rem 12rem' }}>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '1rem 0',
        }}
      >
        <Typography variant="h1" sx={{ fontSize: '2rem', fontWeight: 600 }}>
          <IconButton onClick={() => router.push('/life-scores')}>
            <ChevronLeftIcon sx={{ fontSize: '2rem' }} />
          </IconButton>
          <Trans id='life-scores.assessments.history'>
            History
          </Trans>
        </Typography>

        <HistoryFilters />
      </Box>

      <LifescoreHistoryGraph
        lifescores={lifescores}
        lifescoresIsLoading={isLoading || lifescoreDataIsChanging}
        lifescoresFailedToLoad={isError}
        lifescoreMetrics={lifescoreMetrics}
      />

      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          gap: '0.8rem',
          marginTop: '0.8rem',
        }}
      >
        {lifescores &&
          lifescores
            .toReversed()
            .map((lifescore) => (
              <ScoreActivityCard
                key={lifescore.id}
                lifescore={lifescore}
                lifescoreMetrics={lifescoreMetrics}
              />
            ))}
        {isLoading && (
          <>
            {[...Array(5).keys()].map((key) => (
              <Skeleton key={key} variant="rounded" height={80} />
            ))}
          </>
        )}
      </Box>
    </Box>
  );
}
