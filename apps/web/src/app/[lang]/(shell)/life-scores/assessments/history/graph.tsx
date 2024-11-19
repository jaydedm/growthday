'use client';
import { lifescoresStore } from '@/stores/lifescore-store';
import { useLingui } from '@lingui/react';
import { Box, useTheme } from '@mui/material';
import { alpha, Theme } from '@mui/material/styles';
import { LineChart } from '@mui/x-charts/LineChart';
import dayjs from 'dayjs';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';
import { useMemo, useCallback } from 'react';
import { Lifescore, Lifescores, LifescoreXY } from '../constants/labels';

dayjs.extend(utc);
dayjs.extend(timezone);

type ThemeStyles = (
  theme: Theme
) => Record<string, string | number | Record<string, string | number>>;

type HistoryGraphProps = {
  lifescores: Lifescores | undefined;
  lifescoresIsLoading: boolean;
  lifescoresFailedToLoad: boolean;
  containerStyles?: ThemeStyles;
  chartContainerStyles?: ThemeStyles;
  chartStyles?: ThemeStyles;
  lifescoreType: string;
  HistoryGraphHeader?: React.ReactNode;
  HistoryGraphFooter?: React.ReactNode;
};

export default function LifescoreHistoryGraph({
  lifescores,
  lifescoresIsLoading,
  lifescoresFailedToLoad,
  containerStyles = () => ({}),
  chartContainerStyles = () => ({}),
  chartStyles = () => ({}),
  HistoryGraphHeader,
  lifescoreType,
  HistoryGraphFooter
}: HistoryGraphProps) {
  const theme = useTheme();
  const { i18n } = useLingui();

  const lifescoreDataIsChanging = lifescoresStore.use.lifescoreDataIsChanging();
  const lifescoreMetricFilter =
    lifescoresStore.use.lifescoreMetricHistoryFilter();

  const getLifescoreMetric = useCallback(
    (lifescore: Lifescore, lifescoreMetric: string) => {
      if (lifescoreMetric === 'all') return lifescore.averageScorePercentage;

      const metricKey = lifescoreMetric + 'Score';
      const metricValue = lifescore[metricKey as keyof Lifescore] as number;
      const normalisationQuotient = lifescoreType === 'daily' ? 5 : 10;
      const normalizedMetric = Math.round(
        (metricValue / normalisationQuotient) * 100
      );

      return normalizedMetric;
    },
    [lifescoreType]
  );

  const getLifescoreXYCoordinates = useCallback(
    (lifescores: Lifescores, lifescoreMetric: string): LifescoreXY[] =>
      lifescores.map((lifescore) => ({
        x: dayjs.tz(lifescore.createdAt).startOf('day').toDate(),
        y: getLifescoreMetric(lifescore, lifescoreMetric)
      })),
    [getLifescoreMetric]
  );

  function filterHighestScorePerDay(data: LifescoreXY[]) {
    const highestYByX: { [key: string]: LifescoreXY } = {};
    data.forEach((lifescore: LifescoreXY) => {
      const { x, y } = lifescore;
      const xKey = x.toISOString();

      if (!highestYByX[xKey] || y > highestYByX[xKey].y) {
        highestYByX[xKey] = lifescore;
      }
    });

    return Object.values(highestYByX);
  }

  const allLifescoreXYCoordinates: LifescoreXY[] = useMemo(
    () => getLifescoreXYCoordinates(lifescores ?? [], lifescoreMetricFilter),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      getLifescoreXYCoordinates,
      lifescores,
      lifescoreMetricFilter,
      lifescoreDataIsChanging
    ]
  );

  const dailyHighLifescoreCoordinates = useMemo(() => {
    return filterHighestScorePerDay(allLifescoreXYCoordinates)
      .filter((entry) => entry.x !== undefined && entry.y !== undefined)
      .map((entry) => ({
        x: entry.x,
        y: entry.y
      }));
  }, [allLifescoreXYCoordinates]);

  const valueFormatter = (
    v: number | null,
    { dataIndex }: { dataIndex: number }
  ) => {
    if (v === null) return '';

    const currentDate = dailyHighLifescoreCoordinates[dataIndex]?.x;
    if (!currentDate) return '';

    const dateKey = dayjs.tz(currentDate).startOf('day').toISOString();

    const scoresForCurrentDay = dateToAllScoresMap[dateKey] || [];
    
    const dailyScoreLabel = i18n._({
      id: 'life-scores.graph.daily-score-label',
      message: '{count, plural, one {Daily Score} other {Daily Scores}}',
      values: { count: scoresForCurrentDay.length }
    });
    
    const scoreLabel = i18n._({
      id: 'life-scores.graph.score-label',
      message: '{count, plural, one {Score} other {Scores}}',
      values: { count: scoresForCurrentDay.length }
    });

    const label = lifescoreType === 'daily' ? dailyScoreLabel : scoreLabel;
    return `${label}: ${scoresForCurrentDay.map((score) => `${score}%`).join(', ')}`;
  };

  const dateToAllScoresMap = useMemo(() => {
    const map: Record<string, number[]> = {};

    allLifescoreXYCoordinates.forEach((lifescore) => {
      const dateKey = dayjs(lifescore.x).startOf('day').toISOString();

      if (!map[dateKey]) {
        map[dateKey] = [];
      }

      map[dateKey].push(lifescore.y);
    });

    Object.keys(map).forEach((dateKey) => {
      map[dateKey] = [...new Set(map[dateKey])];
    });

    return map;
  }, [allLifescoreXYCoordinates]);

  return (
    <Box
      sx={(theme) => ({
        background: theme.palette.background.paper,
        padding: '2rem',
        ...containerStyles(theme)
      })}
    >
      <Box
        sx={{
          height: '400px',
          position: 'relative',
          borderRadius: '10px',
          ...chartContainerStyles(theme)
        }}
      >
        {!!HistoryGraphHeader && <>{HistoryGraphHeader}</>}
        <LineChart
          tooltip={{
            trigger: dailyHighLifescoreCoordinates.length ? 'item' : 'none'
          }}
          slotProps={{
            loadingOverlay: {
              message: i18n.t({
                id: 'life-scores.history.loadingOverlayMessage',
                message: 'Loading data...'
              })
            },
            noDataOverlay: {
              message: i18n.t({
                id: 'life-scores.history.noDataOverlayMessage',
                message: 'No data to display'
              })
            }
          }}
          dataset={lifescoresFailedToLoad ? [] : dailyHighLifescoreCoordinates}
          loading={lifescoresIsLoading}
          yAxis={[{ min: 0, max: 100 }]}
          skipAnimation
          xAxis={[
            {
              dataKey: 'x',
              scaleType: 'time',
              tickMinStep: 24 * 60 * 60 * 1000, // minimum 1 day between ticks
              tickInterval: allLifescoreXYCoordinates.map(
                (lifescore) => lifescore.x
              ),
              valueFormatter: (date: Date) => date.toDateString().slice(4, 10)
            }
          ]}
          series={[
            {
              dataKey: 'y',
              color: theme.palette.primary.main,
              area: true,
              valueFormatter
            }
          ]}
          grid={{ horizontal: true }}
          sx={(theme) => ({
            position: 'absolute',
            top: '2rem',
            '.MuiChartsAxis-directionY line, .MuiChartsAxis-directionX .MuiChartsAxis-tick':
              {
                stroke: 'none'
              },
            '.MuiChartsAxis-directionX line': {
              stroke: theme.palette.text.secondary
            },
            tspan: {
              fill: theme.palette.text.secondary
            },
            '.MuiAreaElement-root': {
              fill: 'url(#lifescore-history-graph-gradient)'
            },
            ...chartStyles(theme)
          })}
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
                  stopColor: alpha(theme.palette.primary.main, 0.3)
                }}
              />
              <stop
                offset="100%"
                style={{
                  stopColor: alpha(theme.palette.primary.main, 0)
                }}
              />
            </linearGradient>
          </defs>
        </LineChart>
      </Box>
      {!!HistoryGraphFooter && <>{HistoryGraphFooter}</>}
    </Box>
  );
}
