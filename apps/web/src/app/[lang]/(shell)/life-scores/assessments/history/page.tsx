'use client';
import { useMemo, useState } from 'react';
import { Trans } from '@lingui/macro';
import { Box, FormControl, MenuItem, Select, IconButton, Typography, useTheme, SelectChangeEvent } from '@mui/material';
import { LineChart } from '@mui/x-charts/LineChart';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import { useRouter, useSearchParams } from 'next/navigation';
import { useLifescoreHistory } from '../../api/read';
import { Lifescore, LifescoreType, Lifescores, dailyLifescoreLabels, lifescoreTypeLabels, monthlyLifescoreLabels, weeklyLifescoreLabels } from '../constants/labels';
import dayjs from 'dayjs';

export default function LifescoreHistoryPage() {
  const theme = useTheme();
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialLifescoreType = searchParams.get('initialLifescoreType') as LifescoreType | undefined;

  const [lifescoreType, setLifescoreType] = useState<LifescoreType>(initialLifescoreType ?? 'daily');
  const [lifescoreMetricFilter, setLifescoreMetricFilter] = useState('all');
  const [dayRangeFilter, setDayRangeFilter] = useState(7);

  const updateLifescoreType = (lifescoreType: LifescoreType) => {
    setLifescoreMetricFilter('all');
    setDayRangeFilter(7);
    setLifescoreType(lifescoreType);
  }

  const {
    data: lifescores,
    isError,
    isLoading,
  } = useLifescoreHistory(lifescoreType, dayRangeFilter);

  const getLifescoreMetric = (lifescore: Lifescore, lifescoreMetric: string) => {

    if (lifescoreMetric === "all") return lifescore.averageScorePercentage;

    const metricKey = lifescoreMetric + 'Score';
    const metricValue = lifescore[metricKey as keyof Lifescore] as number;
    const normalizedMetric = Math.ceil(metricValue / 5 * 100);

    return normalizedMetric;
  }

  const getLifescoreXYCoordinates = (lifescores: Lifescores, lifescoreMetric: string) =>
    lifescores.map((lifescore) => ({
      x: dayjs(lifescore.createdAt).startOf('day').toDate(),
      y: getLifescoreMetric(lifescore, lifescoreMetric)
    }))

  const lifescoreXYCoordinates = useMemo(() =>
    getLifescoreXYCoordinates(lifescores ?? [], lifescoreMetricFilter),
    [lifescores, lifescoreMetricFilter]
  );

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

    setLifescoreMetricFilter(metric);
  }

  const changeTimeRange = (e: SelectChangeEvent<number>) => {
    const timeRange = e.target.value as number;

    if (window.analytics) {
      window.analytics.track('Click', {
        lifescoreType,
        timeRange,
        element_id: 'time-range-filter',
        type: 'BUTTON',
      });
    }

    setDayRangeFilter(timeRange);
  }

  return (
    <Box sx={{ padding: '2rem 12rem' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem 0' }}>
        <Typography variant="h1" sx={{ fontSize: '2rem', fontWeight: 600 }}>
          <IconButton onClick={() => router.push('/life-scores')}>
            <ChevronLeftIcon sx={{ fontSize: '2rem' }} />
          </IconButton>
          <Trans id='life-scores.assessments.history'>
            History
          </Trans>
        </Typography>
        <FormControl sx={{ zIndex: 10 }}>
          <Select
            id="lifescore-type-filter"
            value={lifescoreType}
            onChange={(e) => updateLifescoreType(e.target.value as LifescoreType)}
            sx={{
              '& .MuiSelect-select': {
                paddingTop: '6px',
                paddingRight: '30px !important',
                paddingBottom: '6px',
                paddingLeft: '14px',
              }
            }}
          >
            {Object.entries(lifescoreTypeLabels).map(([labelKey, label]) => (
              <MenuItem key={labelKey} value={labelKey}>{label}</MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>
      <Box sx={{
        height: '400px',
        position: 'relative',
        background: theme.palette.background.paper,
        padding: '2rem',
        borderRadius: '10px'
      }}>
        <Box
          sx={{
            position: 'absolute',
            top: '1rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            width: '100%',
            padding: '1rem 2rem'
          }}>
          <Typography
            variant="h2"
            sx={{
              fontSize: '1.5rem',
              fontWeight: 500,
            }}>
            <Trans id="life-scores.assessments.trendline">Trendlines</Trans>
          </Typography>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0 4rem' }} >
            <FormControl sx={{ zIndex: 10 }}>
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
                  }
                }}
              >

                <MenuItem key="all" value="all">
                  <Trans id="life-scores.assessements.all">All</Trans>
                </MenuItem>
                {lifescoreMetrics.map(([scoreKey, scoreName]) => (
                  <MenuItem key={scoreKey} value={scoreKey}>{scoreName}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl sx={{ zIndex: 10 }}>
              <Select
                id="time-range-filter"
                value={dayRangeFilter}
                onChange={changeTimeRange}
                sx={{
                  '& .MuiSelect-select': {
                    paddingTop: '6px',
                    paddingRight: '30px !important',
                    paddingBottom: '6px',
                    paddingLeft: '14px',
                  }
                }}
              >
                <MenuItem value={7}><Trans id="life-scores.assessements.time-filters.7days">7 Days</Trans></MenuItem>
                <MenuItem value={30}><Trans id="life-scores.assessements.time-filters.30days">30 Days</Trans></MenuItem>
                <MenuItem value={90}><Trans id="life-scores.assessements.time-filters.90days">3 Months</Trans></MenuItem>
                <MenuItem value={180}><Trans id="life-scores.assessements.time-filters.180days">6 Months</Trans></MenuItem>
                <MenuItem value={365}><Trans id="life-scores.assessements.time-filters.365days">12 Months</Trans></MenuItem>
                <MenuItem disabled value={'custom'}><Trans id="life-scores.assessements.time-filters.custom">Custom</Trans></MenuItem>
              </Select>
            </FormControl>
          </Box>
        </Box>
        <LineChart
          dataset={isError ? [] : lifescoreXYCoordinates}
          loading={isLoading}
          yAxis={[{ min: 0, max: 100 }]}
          xAxis={[
            {
              dataKey: 'x',
              scaleType: 'time',
              tickMinStep: 24 * 60 * 60 * 1000, // minimum 1 day between ticks
              tickInterval: lifescoreXYCoordinates.map((lifescore) => lifescore.x),
              valueFormatter: (date: Date) => date.toDateString().slice(4, 10)
            }
          ]}
          series={[
            {
              dataKey: 'y',
              color: '#0077F7',
              area: true,
            },
          ]}
          grid={{ horizontal: true }}
          sx={{
            position: 'absolute',
            top: '2rem',
            '.MuiChartsAxis-directionY line, .MuiChartsAxis-directionX .MuiChartsAxis-tick': {
              stroke: 'none'
            },
            '.MuiChartsAxis-directionX line': {
              stroke: theme.palette.text.disabled
            },
            'tspan': {
              fill: theme.palette.text.disabled
            },
            '.MuiAreaElement-root': {
              fill: 'url(#gradient)'
            }
          }}
        >
          <defs>
            <linearGradient id="gradient" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="rgba(0, 119, 247, 0.16)" />
              <stop offset="100%" stopColor="rgba(0, 119, 247, 0)" />
            </linearGradient>
          </defs>
        </LineChart>
      </Box >
    </Box>
  )
}
