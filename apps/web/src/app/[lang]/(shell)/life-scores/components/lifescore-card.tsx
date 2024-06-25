'use client';

import CircularProgress, {
  CircularProgressProps,
} from '@mui/material/CircularProgress';
import Link from '@mui/material/Link';
import { Plural } from '@lingui/macro';
import { ChevronRight } from '@mui/icons-material';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import React from 'react';
import { useRouter } from 'next/navigation';
import Skeleton from '@mui/material/Skeleton';
import { LifescoreType } from '../assessments/constants/labels';

export function LifescoreCard({
  Header,
  PastTimeText,
  assessmentPageLink,
  scorePercentage,
  loading,
  scoreAmount,
  lifescoreType
}: {
  Header: React.ReactNode;
  PastTimeText: React.ReactNode;
  assessmentPageLink: string;
  loading: boolean;
  scorePercentage: number;
  scoreAmount: number;
  lifescoreType: LifescoreType;
}) {
  const router = useRouter();

  const beginAssessment = () => {
    if (window.analytics) {
      window.analytics.track('Click', {
        lifescoreType,
        element_id: 'begin-assessment-button',
        type: 'BUTTON',
      });
    }

    router.push(assessmentPageLink);
  }

  const trackHistoryVisit = () => {
    if (window.analytics) {
      window.analytics.track('Click', {
        lifescoreType,
        element_id: 'lifescore-history-link',
        type: 'LINK',
      });
    }
  }

  return (
    <Box
      sx={{
        backgroundColor: 'background.paper',
        borderRadius: '12px',
        flex: 1,
        padding: '1rem',
      }}
    >
      <Typography
        variant="h3"
        sx={{ fontSize: '1.2rem', fontWeight: 600, textWrap: 'nowrap' }}
      >
        {Header}
      </Typography>

      <Box sx={{ display: 'flex', gap: '2rem', paddingTop: '1rem' }}>
        {!loading && !!scorePercentage && (
          <CircularProgressWithLabel value={scorePercentage} />
        )}

        {loading && <Skeleton width={50} />}

        <Box>
          <Typography
            variant="body1"
            sx={{
              fontSize: '1rem',
              color: 'text.secondary',
              textWrap: 'nowrap',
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
            sx={{ display: 'flex', paddingTop: '0.5rem' }}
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

      <Divider
        sx={{
          margin: '1rem 0',
          width: 'calc(100% + 2rem)',
          transform: 'translateX(-1rem)',
        }}
      />

      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <Typography variant="body1" sx={{ fontWeight: '500' }}>
          <Trans id="life-scores.card.cta.text">Score yourself now</Trans>
        </Typography>

        <Button id="begin-assessment-button" onClick={beginAssessment}>
          <Trans id="life-scores.card.cta.button">Begin</Trans>
        </Button>
      </Box>
    </Box >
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
          justifyContent: 'center',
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
