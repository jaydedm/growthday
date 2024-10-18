'use client';

import { PageLayout } from '@/components/layouts/page-layout';
import { lifescoresStore } from '@/stores/lifescore-store';
import { Trans } from '@lingui/macro';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import ArrowDropUpIcon from '@mui/icons-material/ArrowDropUp';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import {
  Box,
  FormControl,
  IconButton,
  MenuItem,
  Select,
  SelectChangeEvent,
  Skeleton,
  Typography,
  useTheme
} from '@mui/material';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { Virtuoso } from 'react-virtuoso';
import { useLifescoreHistory } from '../../api/read';
import { LifescoreGauge } from '../../components/lifescore-gauge';
import { getLifescoresAverage } from '../../get-lifescores-average';
import {
  Lifescore,
  dailyLifescoreLabels,
  monthlyLifescoreLabels
} from '../constants/labels';
import HistoryFilters from './filters';
import LifescoreHistoryGraph from './graph';
import { ScoreActivityCard } from './ScoreActivityCard';
import { useLifescoreType } from './useLifescoreType';

export default function LifescoreHistoryPage() {
  const router = useRouter();
  const lifescoreType = useLifescoreType();
  const dayRangeFilter = lifescoresStore.use.dayRangeHistoryFilter();
  const lifescoreHistoryMetricFilter =
    lifescoresStore.use.lifescoreMetricHistoryFilter();
  const lifescoreDataIsChanging = lifescoresStore.use.lifescoreDataIsChanging();

  useEffect(() => {
    return () => {
      lifescoresStore.set.resetFilters();
    };
  }, []);

  const {
    data: lifescores,
    isError,
    isLoading
  } = useLifescoreHistory(lifescoreType, dayRangeFilter);

  const mostRecentLifescore = lifescores?.[lifescores.length - 1];

  const lifescoreMetrics = useMemo(() => {
    if (!lifescores) return [];

    let metrics: Record<string, React.ReactNode>;

    if (lifescoreType === 'daily') {
      metrics = dailyLifescoreLabels;
    } else {
      metrics = monthlyLifescoreLabels;
    }

    return Object.entries(metrics);
  }, [lifescores, lifescoreType]);

  const lifescoresHistoryAverage = useMemo(() => {
    if (!lifescores) return 0;

    return getLifescoresAverage(
      lifescores,
      lifescoreHistoryMetricFilter,
      lifescoreType
    );
  }, [lifescores, lifescoreHistoryMetricFilter, lifescoreType]);

  const [expandedMap, setExpandedMap] = useState<Record<number, boolean>>({
    0: true,
  });


  const toggleExpanded = (index: number) => {
    setExpandedMap((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  return (
    <PageLayout>
      <Box
        sx={(theme) => ({
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '1rem 0',
          [theme.breakpoints.down('sm')]: {
            flexDirection: 'column',
            gap: '0.5rem'
          }
        })}
      >
        <Typography variant="h5" component="h1">
          <IconButton onClick={() => router.push('/life-scores')}>
            <ChevronLeftIcon sx={{ fontSize: '2rem' }} />
          </IconButton>
          <Trans id="life-scores.assessments.history">History</Trans>
        </Typography>

        <HistoryFilters />
      </Box>

      <LifescoreHistoryGraph
        lifescores={lifescores}
        lifescoreType={lifescoreType}
        lifescoresIsLoading={isLoading || lifescoreDataIsChanging}
        lifescoresFailedToLoad={isError}
        chartStyles={() => ({ top: '1rem' })}
        HistoryGraphHeader={
          <HistoryGraphHeader lifescoreMetrics={lifescoreMetrics} />
        }
        HistoryGraphFooter={
          <HistoryGraphFooter
            lifescoresIsLoading={isLoading || lifescoreDataIsChanging}
            mostRecentLifescore={mostRecentLifescore}
            lifescoreHistoryAverage={lifescoresHistoryAverage}
            isOnlyLifescore={(lifescores?.length ?? 0) === 1}
          />
        }
      />

      <Typography variant="h6" component="h3">
        <Trans id="life-scores.assessments.score-activity">
          Score Activity
        </Trans>
      </Typography>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          gap: '0.8rem'
        }}
      >
        {lifescores && (
          <Virtuoso
            useWindowScroll
            data={lifescores.toReversed()}
            itemContent={(index, lifescore) => (
              <Box pt="0.8rem">
                <ScoreActivityCard
                  key={lifescore.id}
                  lifescore={lifescore}
                  lifescoreMetrics={lifescoreMetrics}
                  isFirstCard={index === 0}
                  onToggle={() => toggleExpanded(index)}
                  expanded={!!expandedMap[index]} 
                />
              </Box>
            )}
          />
        )}
        {isLoading && (
          <>
            {[...Array(5).keys()].map((key) => (
              <Skeleton key={key} variant="rounded" height={80} />
            ))}
          </>
        )}
      </Box>
    </PageLayout>
  );
}

type HistoryGraphHeaderProps = {
  lifescoreMetrics: Array<
    [lifescoreType: string, translatedLabel: React.ReactNode]
  >;
};

function HistoryGraphHeader({ lifescoreMetrics }: HistoryGraphHeaderProps) {
  const lifescoreType = useLifescoreType();
  const lifescoreMetricFilter =
    lifescoresStore.use.lifescoreMetricHistoryFilter();

  const changeLifescoreMetric = (e: SelectChangeEvent<string>) => {
    const metric = e.target.value;

    if (window.analytics) {
      window.analytics.track('Click', {
        lifescoreType,
        metric,
        element_id: 'lifescore-metric-filter',
        type: 'BUTTON'
      });
    }

    lifescoresStore.set.lifescoreMetricHistoryFilter(metric);
  };

  return (
    <Box
      sx={{
        position: 'absolute',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        width: '100%',
        padding: '1rem 1rem'
      }}
    >
      <Typography
        variant="h2"
        sx={{
          fontSize: '1.5rem',
          fontWeight: 500
        }}
      >
        <Trans id="life-scores.assessments.trendline">Trendlines</Trans>
      </Typography>

      <FormControl sx={{ zIndex: 10, paddingRight: '2rem' }}>
        <Select
          id="lifescore-metric-filter"
          value={lifescoreMetricFilter}
          onChange={changeLifescoreMetric}
          sx={{
            '& .MuiSelect-select': {
              paddingTop: '6px',
              paddingRight: '30px !important',
              paddingBottom: '6px',
              paddingLeft: '14px'
            }
          }}
        >
          <MenuItem key="all" value="all">
            <Trans id="life-scores.assessements.all">All</Trans>
          </MenuItem>
          {lifescoreMetrics.map(([scoreKey, scoreName]) => (
            <MenuItem key={scoreKey} value={scoreKey}>
              {scoreName}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
    </Box>
  );
}

type HistoryGraphFooterProps = {
  lifescoresIsLoading: boolean;
  mostRecentLifescore: Lifescore | undefined;
  lifescoreHistoryAverage: number;
  isOnlyLifescore: boolean;
};

function HistoryGraphFooter({
  lifescoresIsLoading,
  mostRecentLifescore,
  lifescoreHistoryAverage,
  isOnlyLifescore
}: HistoryGraphFooterProps) {
  const theme = useTheme();

  const mostRecentLifescorePercentDifference = useMemo(() => {
    if (!mostRecentLifescore?.previousLifescore)
      return mostRecentLifescore?.averageScorePercentage;

    const currAve = mostRecentLifescore.averageScorePercentage;
    const prevAve =
      mostRecentLifescore.previousLifescore.averageScorePercentage;
    const percentDifference = Math.round(((currAve - prevAve) / prevAve) * 100);

    return percentDifference;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mostRecentLifescore]);

  const renderPercentDifference = (percentDifference: number) => {
    const icon =
      percentDifference > 0 ? (
        <ArrowDropUpIcon
          viewBox="0 0 8 8"
          sx={{
            color: theme.palette.success.main,
            '& path': { transform: 'scale(0.4) translate(-2px, -3px)' }
          }}
        />
      ) : (
        <ArrowDropDownIcon
          viewBox="0 0 8 8"
          sx={{
            color: theme.palette.error.main,
            '& path': { transform: 'scale(0.4) translate(-2px, -3px)' }
          }}
        />
      );

    return (
      <>
        <span
          style={{
            color:
              percentDifference > 0
                ? theme.palette.success.main
                : theme.palette.error.main
          }}
        >
          {Math.abs(percentDifference)}%
        </span>
        {icon}
      </>
    );
  };

  if (!lifescoresIsLoading && !mostRecentLifescore) return null;

  return (
    <Box
      sx={(theme) => ({
        display: 'flex',
        alignItems: 'center',
        gap: '1rem',
        background: theme.palette.background.default,
        marginTop: '2rem',
        padding: '1rem',
        borderRadius: '10px'
      })}
    >
      {lifescoresIsLoading && <Skeleton variant="rounded" height={100} />}
      {mostRecentLifescore && (
        <>
          <LifescoreGauge value={lifescoreHistoryAverage} />
          <Box>
            <Typography
              variant="body1"
              sx={{
                fontSize: '0.8rem',
                fontWeight: 600,
                color: 'text.disabled'
              }}
            >
              <Trans id="life-scores.assessments.average-score">
                AVG SCORE
              </Trans>
            </Typography>
            {!isOnlyLifescore && (
              <Typography
                variant="h4"
                sx={{ fontSize: '1rem', fontWeight: 500 }}
              >
                {Number(mostRecentLifescorePercentDifference) > 0 && (
                  <Trans id="life-scores.assessments.average-improvement">
                    Your scores have improved{' '}
                    {renderPercentDifference(
                      mostRecentLifescorePercentDifference!
                    )}{' '}
                    since your last time.
                  </Trans>
                )}

                {Number(mostRecentLifescorePercentDifference) === 0 && (
                  <Trans id="life-scores.assessments.no-improvement">
                    Your scores remained the same since your last time.
                  </Trans>
                )}

                {Number(mostRecentLifescorePercentDifference) < 0 && (
                  <Trans id="life-scores.assessments.average-unimprovement">
                    Your scores have decreased{' '}
                    {renderPercentDifference(
                      mostRecentLifescorePercentDifference!
                    )}{' '}
                    since your last time.
                  </Trans>
                )}
              </Typography>
            )}
          </Box>
        </>
      )}
    </Box>
  );
}
