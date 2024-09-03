'use client';

import { DashboardCardItemStreakType } from '@/__generated__/API';
import { useGetDashboardCard } from '@/api/dashboard/get';
import { DailyStreakIcon } from '@/assets/icons/dashboard/daily-streak-icon';
import { EveningStreakIcon } from '@/assets/icons/dashboard/evening-streak-icon';
import { PageLayout } from '@/components/layouts/page-layout';
import { Trans } from '@lingui/macro';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useMemo } from 'react';
import { DashboardStreak } from './dashboard-streak';
import { DashboardCards } from './dashboard-cards';

export function DashboardLayout({ date }: { date: string }) {
  const { data } = useGetDashboardCard(date);

  const dailyCards = useMemo(
    () =>
      data?.children.filter(
        (item) => item.streakType === DashboardCardItemStreakType.DAILY
      ) ?? [],
    [data]
  );

  const eveningCards = useMemo(
    () =>
      data?.children.filter(
        (item) => item.streakType === DashboardCardItemStreakType.EVENING
      ) ?? [],
    [data]
  );

  return (
    <PageLayout>
      {dailyCards.length > 0 && (
        <Stack direction="column" spacing={0.5}>
          <Stack spacing={2} justifyContent="space-between">
            <Typography
              gutterBottom
              variant="h6"
              component="h2"
              data-testid="dashboard-morning-streak-title"
            >
              <Trans id="dashboard.daily-streak-title">
                <DailyStreakIcon sx={{ verticalAlign: 'sub' }} /> Your daily
                growth streak
              </Trans>
            </Typography>
            <DashboardStreak streakType={DashboardCardItemStreakType.DAILY} />
          </Stack>
          <DashboardCards
            cards={dailyCards}
            date={date}
            streakType={DashboardCardItemStreakType.DAILY}
          />
        </Stack>
      )}
      {eveningCards.length > 0 && (
        <Stack direction="column" spacing={0.5}>
          <Stack spacing={2} justifyContent="space-between">
            <Typography
              gutterBottom
              variant="h6"
              component="h2"
              data-testid="dashboard-evening-streak-title"
            >
              <Trans id="dashboard.evening-streak-title">
                <EveningStreakIcon sx={{ verticalAlign: 'sub' }} /> Your evening
                growth streak
              </Trans>
            </Typography>
            <DashboardStreak streakType={DashboardCardItemStreakType.EVENING} />
          </Stack>
          <DashboardCards
            cards={eveningCards}
            date={date}
            streakType={DashboardCardItemStreakType.EVENING}
          />
        </Stack>
      )}
    </PageLayout>
  );
}
