'use client';

import { alpha } from '@mui/material/styles';
import React, { useCallback, useMemo } from 'react';
import { Box, Divider, Popper, Typography, useTheme } from '@mui/material';
import ArrowDropUpIcon from '@mui/icons-material/ArrowDropUp';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import { BarChart, BarItem, BarLabelProps } from '@mui/x-charts/BarChart';
import { Lifescore } from '../constants/labels';
import dayjs from 'dayjs';
import useMediaQuery from '@mui/material/useMediaQuery';
import { PopperProps } from '@mui/x-charts/ChartsTooltip';
import { Trans } from '@lingui/macro';
import { useLifescoreType } from './useLifescoreType';
import { useLingui } from '@lingui/react';

type LifescoreMetricBarChartProps = {
  lifescore: Lifescore;
  lifescoreMetrics: Array<[string, React.ReactNode]>;
  width: number;
  height: number;
};

export function LifescoreMetricBarChart({
  lifescore,
  lifescoreMetrics,
  width,
  height
}: LifescoreMetricBarChartProps) {
  const muiTheme = useTheme();
  const { i18n } = useLingui();
  const lifescoreType = useLifescoreType();
  const belowLgBreakpoint = useMediaQuery(muiTheme.breakpoints.down('lg'));

  const convert5ScoreScaleTo100ScoreScale = (fiveScaleScore: number) =>
    Math.round((fiveScaleScore / 5) * 100);

  const convert10ScoreScaleTo100ScoreScale = (tenScaleScore: number) =>
    Math.round((tenScaleScore / 10) * 100);

  const data = useMemo(
    () =>
      lifescoreMetrics.map(([metricKey, metricLabel]) => {
        let currentScore = Number(
          lifescore[(metricKey + 'Score') as keyof Lifescore]
        );
        let previousScore: number | null = null;
        let unalteredPreviousScore: number | null = null;
        let percentDifference: number | null = null;

        if (lifescore.previousLifescore) {
          previousScore =
            Number(
              lifescore.previousLifescore[
                (metricKey + 'Score') as keyof Lifescore
              ]
            ) ?? null;
          percentDifference = Math.round(
            ((currentScore - previousScore) / previousScore) * 100
          );
          previousScore =
            lifescoreType === 'daily'
              ? convert5ScoreScaleTo100ScoreScale(previousScore)
              : convert10ScoreScaleTo100ScoreScale(previousScore);

          unalteredPreviousScore = previousScore;
        }

        currentScore =
          lifescoreType === 'daily'
            ? convert5ScoreScaleTo100ScoreScale(currentScore)
            : convert10ScoreScaleTo100ScoreScale(currentScore);

        // stacked bars are additive so this hack makes sure
        // that the stacked bars display at the appropriate values
        if (previousScore && currentScore > previousScore) {
          previousScore = null;
        } else if (previousScore && !(currentScore > previousScore)) {
          previousScore -= currentScore;
        }

        return {
          metric: i18n.t((metricLabel as any).props.id),
          currentScore,
          previousScore,
          unalteredPreviousScore,
          percentDifference
        };
      }),
    [lifescore, lifescoreMetrics, lifescoreType, i18n]
  );

  const barLabelRenderer = useCallback(
    (barItem: BarItem) => {
      // The purpose of this function is to only render the percent
      // difference of the bar with the highest score, i.e. current
      // score if current score is higher and previous score if not
      if (barItem.value === undefined || barItem.value === null) return null;

      const previousScore = data[barItem.dataIndex].previousScore ?? -Infinity;
      const unalteredPreviousScore =
        data[barItem.dataIndex]?.unalteredPreviousScore ?? -Infinity;
      const currentScore = data[barItem.dataIndex].currentScore;
      const value = barItem.value;

      const isCurrentScoreBar = barItem.seriesId === 'auto-generated-id-0';
      const isPreviousScoreBar = barItem.seriesId === 'auto-generated-id-1';

      if (
        value === currentScore &&
        isCurrentScoreBar &&
        value >= unalteredPreviousScore
      ) {
        return data[barItem.dataIndex]?.percentDifference?.toString();
      } else if (
        value === previousScore &&
        isPreviousScoreBar &&
        unalteredPreviousScore > currentScore
      ) {
        return data[barItem.dataIndex]?.percentDifference?.toString();
      }

      return null;
    },
    [data]
  );

  const Tooltip = (props: PopperProps) => {
    if (!props.anchorEl) return null;

    // @ts-ignore
    const { index } = props.children.props.axisData.x ?? {};
    const dataPoint = data[index];

    const previousScore = dataPoint?.unalteredPreviousScore;

    return (
      <Popper open={props.open} anchorEl={props.anchorEl} placement="top">
        <Box
          sx={(theme) => ({
            background: theme.palette.background.default,
            padding: '1rem',
            borderRadius: '10px'
          })}
        >
          {dataPoint.metric}
          <Divider
            sx={{
              margin: '1rem 0',
              width: 'calc(100% + 2rem)',
              transform: 'translateX(-1rem)'
            }}
          />

          <Typography>
            <Trans id="life-scores.history.tooltip.current-score">
              Current: {dataPoint.currentScore}%
            </Trans>
          </Typography>

          {!!previousScore && (
            <>
              <Typography>
                <Trans id="life-scores.history.tooltip.previous-score">
                  Previous: {dataPoint.unalteredPreviousScore}%
                </Trans>
              </Typography>
              <Typography>
                <Trans id="life-scores.history.tooltip.percent-change">
                  Percent Change: {dataPoint.percentDifference}%
                </Trans>
              </Typography>
            </>
          )}
        </Box>
      </Popper>
    );
  };

  return (
    <BarChart
      axisHighlight={{
        x: 'band',
        y: 'band'
      }}
      dataset={data}
      // 110 max instead of 100 to give extra space to bar labels sitting at above 100
      yAxis={[{ min: 0, max: 110 }]}
      series={[
        {
          dataKey: 'currentScore',
          stack: 'lifescores',
          valueFormatter: (value) => 'Current: ' + value + '%'
        },
        {
          dataKey: 'previousScore',
          stack: 'lifescores',
          valueFormatter: (_, { dataIndex }) => {
            const previousScore = data[dataIndex]?.unalteredPreviousScore ?? 0;
            return 'Previous: ' + previousScore + '%';
          }
        },
        {
          dataKey: 'percentDifference',
          stack: 'lifescores',
          valueFormatter: (value) => 'Percent Change: ' + value + '%'
        }
      ]}
      barLabel={barLabelRenderer}
      slots={{ barLabel: BarLabel }}
      tooltip={{ trigger: 'axis' }}
      xAxis={[
        {
          scaleType: 'band',
          dataKey: 'metric',
          // @ts-ignore for some reason typescript thinks that categoryGapRatio does not exist
          categoryGapRatio: 0.5,
          tickLabelStyle: {
            lineHeight: 1.2
          },
          valueFormatter: (xLabel) => {
            return xLabel.split(' ').join('\n');
          }
        }
      ]}
      grid={{ horizontal: true }}
      sx={{
        position: 'relative',
        '.MuiChartsAxis-directionY line, .MuiChartsAxis-directionX .MuiChartsAxis-tick':
          {
            stroke: 'none'
          },
        '.MuiChartsAxis-directionX line': {
          stroke: muiTheme.palette.text.disabled
        },
        tspan: {
          fill: muiTheme.palette.text.disabled
        },
        '.MuiAreaElement-root': {
          fill: 'url(#gradient)'
        },
        '& .MuiChartsGrid-line': {
          strokeDasharray: '5, 5'
        },
        '& .MuiBarElement-root': {
          rx: '5',
          ry: '5'
        },
        '& .MuiBarElement-root.MuiBarElement-series-auto-generated-id-0': {
          stroke: muiTheme.palette.info.main,
          strokeWidth: '1',
          fill: 'url(#lifescore-metric-barchart-gradient)'
        },
        '& .MuiBarElement-root.MuiBarElement-series-auto-generated-id-1': {
          fill: muiTheme.palette.grey[200]
        },
        '& .MuiChartsAxis-directionX tspan': {
          display: belowLgBreakpoint ? 'none' : ''
        }
      }}
      width={width}
      height={height}
    >
      <defs>
        <linearGradient
          id="lifescore-metric-barchart-gradient"
          x1="0%"
          y1="0%"
          x2="0%"
          y2="100%"
        >
          <stop
            offset="0%"
            style={{
              stopColor: alpha(muiTheme.palette.primary.main, 0.3)
            }}
          />
          <stop
            offset="100%"
            style={{
              stopColor: alpha(muiTheme.palette.background.paper, 0)
            }}
          />
        </linearGradient>
      </defs>
    </BarChart>
  );
}

const BarLabel = (props: BarLabelProps) => {
  const muiTheme = useTheme();
  const belowLgBreakpoint = useMediaQuery(muiTheme.breakpoints.down('lg'));

  const percentDifference = props.children as string;
  const isPositive = percentDifference[0] !== '-';

  // @ts-ignore
  const posX = props.style?.x?.animation?.to - 3;
  const posY =
    // @ts-ignore
    props.style.y.animation.to - props.style.height.animation.to / 2 - 10;

  if (!posX || !posY) return null;

  const positiveColor = muiTheme.palette.success.main;
  const negativeColor = muiTheme.palette.grey[600];

  if (belowLgBreakpoint) return null;

  return (
    <>
      <text
        x={posX}
        y={posY}
        fill={isPositive ? positiveColor : negativeColor}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={12}
      >
        {props.children}%
      </text>
      <svg
        x={+posX + 5 + 2 * percentDifference.length}
        y={+posY - 9}
        width={20}
        height={20}
      >
        {isPositive && <ArrowDropUpIcon sx={{ color: positiveColor }} />}
        {!isPositive && <ArrowDropDownIcon sx={{ color: negativeColor }} />}
      </svg>
    </>
  );
};

export function LifescoreMetricBarChartLegend({
  lifescore
}: {
  lifescore: Lifescore;
}) {
  const muiTheme = useTheme();

  const { light, contrastText } = muiTheme.palette.primary;

  const currentDate = useMemo(
    () => dayjs(lifescore.createdAt).format('MMMM D'),
    [lifescore]
  );
  const previousDate = useMemo(() => {
    if (!lifescore.previousLifescore) return;

    return dayjs(lifescore.previousLifescore.createdAt).format('MMMM D');
  }, [lifescore]);

  return (
    <legend>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          gap: '1rem'
        }}
      >
        <Box sx={{ display: 'flex', gap: '0.5rem' }}>
          <Box
            sx={{
              width: '1.5rem',
              height: '1.5rem',
              borderRadius: '5px',
              border: `1px solid ${muiTheme.palette.info.main}`,
              background: `background: linear-gradient(180deg, ${light} 0%, ${contrastText} 100%)`
            }}
          ></Box>
          <Typography>{currentDate}</Typography>
        </Box>
        {lifescore.previousLifescore && (
          <Box sx={{ display: 'flex', gap: '0.5rem' }}>
            <Box
              sx={{
                width: '1.5rem',
                height: '1.5rem',
                borderRadius: '5px',
                background: muiTheme.palette.grey[200]
              }}
            ></Box>
            <Typography>{previousDate}</Typography>
          </Box>
        )}
      </Box>
    </legend>
  );
}
