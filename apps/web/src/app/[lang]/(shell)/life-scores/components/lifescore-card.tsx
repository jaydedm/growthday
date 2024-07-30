'use client';

import CircularProgress, {
  CircularProgressProps
} from '@mui/material/CircularProgress';
import Link from '@mui/material/Link';
import { Plural } from '@lingui/macro';
import { ChevronRight } from '@mui/icons-material';
import Button from '@mui/material/Button';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import React, { useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Skeleton from '@mui/material/Skeleton';
import { LifescoreType, Lifescores } from '../assessments/constants/labels';
import dayjs from 'dayjs';
import LifescoreHistoryGraph from '../assessments/history/graph';
import ArrowDropUpIcon from '@mui/icons-material/ArrowDropUp';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import { getLifescoresAverage } from '../get-lifescores-average';

export function LifescoreCard({
  lifescores,
  Header,
  PastTimeText,
  assessmentPageLink,
  loading,
  scoreAmount,
  lifescoreType
}: {
  lifescores: Lifescores | undefined;
  Header: React.ReactNode;
  PastTimeText: React.ReactNode;
  assessmentPageLink: string;
  loading: boolean;
  scoreAmount: number;
  lifescoreType: LifescoreType;
}) {
  const router = useRouter();

  const beginAssessment = () => {
    if (window.analytics) {
      window.analytics.track('Click', {
        lifescoreType,
        element_id: 'begin-assessment-button',
        type: 'BUTTON'
      });
    }

    router.push(assessmentPageLink);
  };

  const trackHistoryVisit = () => {
    if (window.analytics) {
      window.analytics.track('Click', {
        lifescoreType,
        element_id: 'lifescore-history-link',
        type: 'LINK'
      });
    }
  };

  const getCurrentDate = () => {
    if (lifescoreType === 'daily') {
      return dayjs().format('MMMM D, YYYY');
    }

    return dayjs().format('MMMM YYYY');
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
      <Box sx={{ display: 'flex', alignItems: 'center', paddingLeft: '1rem' }}>
        <Typography
          variant="body1"
          sx={(theme) => ({
            fontSize: '0.8rem',
            color:
              percentDifference > 0
                ? theme.palette.success.main
                : theme.palette.error.main
          })}
        >
          {percentDifference}%
        </Typography>
        {percentDifference > 0 && (
          <ArrowDropUpIcon
            sx={(theme) => ({ color: theme.palette.success.main })}
          />
        )}
        {percentDifference < 0 && (
          <ArrowDropDownIcon
            sx={(theme) => ({ color: theme.palette.error.main })}
          />
        )}
      </Box>
    );
  }, [lifescores]);

  return (
    <Box
      sx={{
        backgroundColor: 'background.paper',
        borderRadius: '12px',
        flex: 1,
        padding: '1rem'
      }}
    >
      <Box
        sx={(theme) => ({
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          [theme.breakpoints.down('sm')]: {
            flexDirection: 'column',
            gap: '1rem'
          }
        })}
      >
        <Typography
          variant="h3"
          sx={{ fontSize: '1.2rem', fontWeight: 600, textWrap: 'nowrap' }}
        >
          {Header}
        </Typography>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <CalendarTodayIcon
              sx={{ fontSize: '1rem', color: 'text.disabled' }}
            />
            <Typography variant="body2" sx={{ color: 'text.disabled' }}>
              {getCurrentDate()}
            </Typography>
          </Box>
          <Button id="begin-assessment-button" onClick={beginAssessment}>
            <Trans id="life-scores.card.cta.button">Take Assessment</Trans>
          </Button>
        </Box>
      </Box>

      <Box
        sx={(theme) => ({
          display: 'flex',
          padding: '1rem',
          marginTop: '1rem',
          background: theme.palette.background.default,
          borderRadius: '10px',
          height: '13rem',
          [theme.breakpoints.down('lg')]: {
            flexDirection: 'column',
            height: '20rem'
          }
        })}
      >
        <Box
          sx={(theme) => ({
            display: 'flex',
            alignItems: 'center',
            gap: '2rem',
            [theme.breakpoints.down('lg')]: {
              justifyContent: 'center'
            }
          })}
        >
          {!loading && (
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem'
              }}
            >
              {!!lifescoresAverage && (
                <CircularProgressWithLabel value={lifescoresAverage} />
              )}
              {mostRecentLifescorePercentChange}
            </Box>
          )}

          {loading && <Skeleton width={50} height={100} />}

          <Box
            sx={(theme) => ({ background: theme.palette.background.default })}
          >
            <Typography
              variant="body1"
              sx={{
                fontSize: '0.8rem',
                fontWeight: 500,
                color: 'text.secondary',
                textWrap: 'nowrap'
              }}
            >
              {PastTimeText}
            </Typography>

            <Typography
              variant="body1"
              sx={{ fontSize: '1.1rem', fontWeight: 600 }}
            >
              {!loading && scoreAmount && (
                <Plural
                  id="life-scores.card.score.text"
                  value={Number(scoreAmount)}
                  one="1 Score"
                  other="# Scores"
                />
              )}

              {loading && <Skeleton />}
            </Typography>

            <Link
              id="lifescore-history-link"
              data-testid="lifescore-history-link"
              href={`/life-scores/assessments/history?initialLifescoreType=${lifescoreType}`}
              sx={(theme) => ({
                display: 'flex',
                paddingTop: '0.5rem',
                color: theme.palette.text.primary
              })}
              onClick={trackHistoryVisit}
            >
              <Typography
                variant="body2"
                sx={{ fontSize: '1rem', textWrap: 'noWrap' }}
              >
                <Trans id="life-scores.card.history.link">View History</Trans>
              </Typography>
              <ChevronRight />
            </Link>
          </Box>
        </Box>

        <Box sx={{ flex: 1 }}>
          <LifescoreHistoryGraph
            lifescores={lifescores}
            lifescoresIsLoading={loading}
            lifescoresFailedToLoad={false}
            containerStyles={(theme) => ({
              background: 'none',
              padding: 0
            })}
            chartContainerStyles={(theme) => ({
              height: '14rem'
            })}
            chartStyles={(theme) => ({
              top: '-2rem',
              right: '-3rem',
              [theme.breakpoints.down('lg')]: {
                right: '-1rem'
              }
            })}
          />
        </Box>
      </Box>
    </Box>
  );
}

export function CircularProgressWithLabel(
  props: CircularProgressProps & { value: number }
) {
  return (
    <Box sx={{ position: 'relative', display: 'inline-flex' }}>
      <CircularProgress size="5rem" variant="determinate" {...props} />
      <Box
        sx={{
          top: 0,
          left: 0,
          bottom: 0,
          right: 0,
          position: 'absolute',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      >
        <Typography
          variant="caption"
          component="div"
          color="primary.main"
          sx={{ fontSize: '1rem', fontWeight: 500 }}
        >
          {props.value}%
        </Typography>
      </Box>
    </Box>
  );
}
