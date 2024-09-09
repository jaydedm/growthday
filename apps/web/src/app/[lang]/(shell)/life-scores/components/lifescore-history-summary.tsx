import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import dayjs from 'dayjs';
import { useMemo } from 'react';
import {
  LifescoreType,
  lifescoreTypeLabels
} from '../assessments/constants/labels';
import { BeginAssessmentButton } from './begin-assessment-button';
import { LifescoreHistoryCard } from './lifescore-history-card';
import { Suspense } from 'react';
import Skeleton from '@mui/material/Skeleton';

export type LifescoreSummaryProps = {
  lifescoreType: LifescoreType;
};

export function LifescoreHistorySummary({
  lifescoreType
}: LifescoreSummaryProps) {
  const getCurrentDate = useMemo(() => {
    if (lifescoreType === 'daily') {
      return dayjs().format('LL'); // Localized long date format (e.g., "September 9, 2024")
    }
    return dayjs().format('MMMM YYYY'); // Month and year format for monthly lifescore
  }, [lifescoreType]);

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
              {lifescoreTypeLabels[lifescoreType] || 'Lifescore Summary'}{' '}
            </Typography>

            <Stack
              alignItems="center"
              justifyContent="space-between"
              spacing={2}
              width={{ xs: '100%', md: 'auto' }}
            >
              <Typography variant="body2" color="text.secondary">
                <CalendarTodayIcon
                  sx={{ fontSize: '1rem', verticalAlign: 'sub' }}
                  color="inherit"
                />{' '}
                {getCurrentDate}
              </Typography>
              <BeginAssessmentButton lifescoreType={lifescoreType} />
            </Stack>
          </Stack>

          <Box borderRadius={1} sx={{ backgroundColor: 'background.default' }}>
            <Suspense
              fallback={
                <Skeleton
                  variant="rectangular"
                  height="12rem"
                  sx={{ borderRadius: 1 }}
                />
              }
            >
              <LifescoreHistoryCard lifescoreType={lifescoreType} />
            </Suspense>
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
}
