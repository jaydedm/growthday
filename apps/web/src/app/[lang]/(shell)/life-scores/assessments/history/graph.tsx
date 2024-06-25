'use client';
import { useMemo } from 'react';
import { Trans } from '@lingui/macro';
import {
  Box,
  FormControl,
  MenuItem,
  Select,
  SelectChangeEvent,
  Skeleton,
  Typography,
  useTheme,
} from '@mui/material';
import ArrowDropUpIcon from '@mui/icons-material/ArrowDropUp';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import { LineChart } from '@mui/x-charts/LineChart';
import { Lifescore, Lifescores } from '../constants/labels';
import dayjs from 'dayjs';
import { lifescoresStore } from '@/stores/lifescore-store';
import { useLifescoreType } from './useLifescoreType';
import { CircularProgressWithLabel } from '../../components/lifescore-card';

type HistoryGraphProps = {
  lifescores: Lifescores | undefined;
  lifescoresIsLoading: boolean;
  lifescoresFailedToLoad: boolean;
  lifescoreMetrics: Array<
    [lifescoreType: string, translatedLabel: React.ReactNode]
  >;
};

export default function LifescoreHistoryGraph({
  lifescores,
  lifescoresIsLoading,
  lifescoresFailedToLoad,
  lifescoreMetrics,
}: HistoryGraphProps) {
  const theme = useTheme();

  const mostRecentLifescore = lifescores?.[lifescores.length - 1];
  const lifescoreType = useLifescoreType();
  const lifescoreMetricFilter =
    lifescoresStore.use.lifescoreMetricHistoryFilter();
  const lifescoreDataIsChanging = lifescoresStore.use.lifescoreDataIsChanging();

  const getLifescoreMetric = (
    lifescore: Lifescore,
    lifescoreMetric: string
  ) => {
    if (lifescoreMetric === 'all') return lifescore.averageScorePercentage;

    const metricKey = lifescoreMetric + 'Score';
    const metricValue = lifescore[metricKey as keyof Lifescore] as number;
    const normalizedMetric = Math.ceil((metricValue / 5) * 100);

    return normalizedMetric;
  };

  const changeLifescoreMetric = (e: SelectChangeEvent<string>) => {
    const metric = e.target.value;

    if (window.analytics) {
      window.analytics.track('Click', {
        lifescoreType,
        metric,
        element_id: 'lifescore-metric-filter',
        type: 'BUTTON',
      });
    }

    lifescoresStore.set.lifescoreMetricHistoryFilter(metric);
  };

  const getLifescoreXYCoordinates = (
    lifescores: Lifescores,
    lifescoreMetric: string
  ) =>
    lifescores.map((lifescore) => ({
      x: dayjs(lifescore.createdAt).startOf('day').toDate(),
      y: getLifescoreMetric(lifescore, lifescoreMetric),
    }));

  const lifescoreXYCoordinates = useMemo(
    () => getLifescoreXYCoordinates(lifescores ?? [], lifescoreMetricFilter),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [lifescores, lifescoreMetricFilter, lifescoreDataIsChanging]
  );

  const getMostRecentLifescorePercentDifference = (
    mostRecentLifescore: Lifescore
  ) => {
    if (!mostRecentLifescore.previousLifescore) return;

    const currAve = mostRecentLifescore.averageScorePercentage;
    const prevAve =
      mostRecentLifescore.previousLifescore.averageScorePercentage;
    const percentDifference = Math.ceil(((currAve - prevAve) / prevAve) * 100);
    const icon =
      percentDifference > 0 ? (
        <ArrowDropUpIcon
          viewBox="0 0 8 8"
          sx={{
            color: theme.palette.success.main,
            '& path': { transform: 'scale(0.4) translate(-2px, -3px)' },
          }}
        />
      ) : (
        <ArrowDropDownIcon
          viewBox="0 0 8 8"
          sx={{
            color: theme.palette.error.main,
            '& path': { transform: 'scale(0.4) translate(-2px, -3px)' },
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
                : theme.palette.error.main,
          }}
        >
          {percentDifference}%
        </span>
        {icon}
      </>
    );
  };

  return (
    <Box
      sx={{
        background: theme.palette.background.paper,
        padding: '2rem',
      }}
    >
      <Box
        sx={{
          height: '400px',
          position: 'relative',
          borderRadius: '10px',
        }}
      >
        <Box
          sx={{
            position: 'absolute',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            width: '100%',
            padding: '1rem 1rem',
          }}
        >
          <Typography
            variant="h2"
            sx={{
              fontSize: '1.5rem',
              fontWeight: 500,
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
                  paddingLeft: '14px',
                },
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
        <LineChart
          dataset={lifescoresFailedToLoad ? [] : lifescoreXYCoordinates}
          loading={lifescoresIsLoading}
          yAxis={[{ min: 0, max: 100 }]}
          skipAnimation
          xAxis={[
            {
              dataKey: 'x',
              scaleType: 'time',
              tickMinStep: 24 * 60 * 60 * 1000, // minimum 1 day between ticks
              tickInterval: lifescoreXYCoordinates.map(
                (lifescore) => lifescore.x
              ),
              valueFormatter: (date: Date) => date.toDateString().slice(4, 10),
            },
          ]}
          series={[
            {
              dataKey: 'y',
              color: theme.palette.primary.main,
              area: true,
            },
          ]}
          grid={{ horizontal: true }}
          sx={{
            position: 'absolute',
            top: '2rem',
            '.MuiChartsAxis-directionY line, .MuiChartsAxis-directionX .MuiChartsAxis-tick':
              {
                stroke: 'none',
              },
            '.MuiChartsAxis-directionX line': {
              stroke: theme.palette.text.disabled,
            },
            tspan: {
              fill: theme.palette.text.disabled,
            },
            '.MuiAreaElement-root': {
              fill: 'url(#lifescore-history-graph-gradient)',
            },
          }}
        >
          <defs>
            <linearGradient
              id="lifescore-history-graph-gradient"
              x1="0"
              x2="0"
              y1="0"
              y2="1"
            >
              <stop
                offset="0%"
                style={{
                  stopColor: theme.palette.primary.light,
                }}
              />
              <stop
                offset="100%"
                style={{
                  stopColor: theme.palette.primary.contrastText,
                }}
              />
            </linearGradient>
          </defs>
        </LineChart>
      </Box>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: '1rem',
          background: theme.palette.background.default,
          marginTop: '2rem',
          padding: '1rem',
          borderRadius: '10px',
        }}
      >
        {lifescoresIsLoading && <Skeleton variant="rounded" height={100} />}
        {mostRecentLifescore && (
          <>
            <CircularProgressWithLabel
              value={mostRecentLifescore.averageScorePercentage}
            />
            <Box>
              <Typography
                variant="body1"
                sx={{
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  color: 'text.disabled',
                }}
              >
                <Trans id="life-scores.assessments.average-score">
                  AVG SCORE
                </Trans>
              </Typography>
              <Typography
                variant="h4"
                sx={{ fontSize: '1rem', fontWeight: 500 }}
              >
                <Trans id="life-scores.assessments.average-improvement">
                  Your scores have improved{' '}
                  {getMostRecentLifescorePercentDifference(mostRecentLifescore)}{' '}
                  since your last time.
                </Trans>
              </Typography>
            </Box>
          </>
        )}
      </Box>
    </Box>
  );
}
