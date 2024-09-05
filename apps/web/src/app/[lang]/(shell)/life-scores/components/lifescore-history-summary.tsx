'use client';

import { LifescoreHistoryCard } from './lifescore-history-card';
import Button from '@mui/material/Button';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import {
  LifescoreType,
  lifescoreTypeLabels
} from '../assessments/constants/labels';
import dayjs from 'dayjs';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Stack from '@mui/material/Stack';

export type LifescoreSummaryProps = {
  lifescoreType: LifescoreType;
};

export function LifescoreHistorySummary({
  lifescoreType
}: LifescoreSummaryProps) {
  const trackBeginAssessmentVisit = () => {
    if (window.analytics) {
      window.analytics.track('Click', {
        lifescoreType,
        element_id: 'begin-assessment-button',
        type: 'BUTTON'
      });
    }
  };

  const getCurrentDate = () => {
    if (lifescoreType === 'daily') {
      return dayjs().format('MMMM D, YYYY');
    }

    return dayjs().format('MMMM YYYY');
  };

  return (
    <Card>
      <CardContent>
        <Stack direction="column" spacing={2}>
          <Stack
            spacing={0}
            direction={{ xs: 'column', md: 'row' }}
            alignItems={{ xs: 'flex-start', md: 'center' }}
            justifyContent="space-between"
          >
            <Typography variant="h6" component="h3">
              {lifescoreTypeLabels[lifescoreType]}
            </Typography>

            <Stack
              alignItems="center"
              justifyContent="space-between"
              spacing={2}
              width={{ xs: '100%', md: 'auto' }}
            >
              <Typography variant="body2" color="text.disabled">
                <CalendarTodayIcon
                  sx={{ fontSize: '1rem', verticalAlign: 'sub' }}
                  color="inherit"
                />{' '}
                {getCurrentDate()}
              </Typography>
              <Button
                id="begin-assessment-button"
                href={`/life-scores/assessments/${lifescoreType}`}
                onClick={trackBeginAssessmentVisit}
              >
                <Trans id="life-scores.card.cta.button">Take Assessment</Trans>
              </Button>
            </Stack>
          </Stack>

          <Box borderRadius={1} sx={{ backgroundColor: 'background.default' }}>
            <LifescoreHistoryCard lifescoreType={lifescoreType} />
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
}
