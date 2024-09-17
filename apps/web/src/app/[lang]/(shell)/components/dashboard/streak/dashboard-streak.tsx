'use client';

import {
  useGetDashboardStreak,
  useOnUpdateDashboardStreak
} from '@/api/dashboard/get-streak';
import { DashboardStreakModal } from './dashboard-streak-modal';
import { usePopupState, bindDialog } from 'material-ui-popup-state/hooks';
import { DashboardStreakDates } from './dashboard-streak-dates';
import { authStore } from '@/stores/auth-store';
import Paper from '@mui/material/Paper';
import { useMemo } from 'react';
import { createWeekDates } from '../utils/week-dates';
import dayjs from 'dayjs';

export function DashboardStreak({ date }: { date: string }) {
  const dialogState = usePopupState({
    variant: 'dialog'
  });
  const weekDates = useMemo(() => createWeekDates(date), [date]);
  const userId = authStore.useTracked.userId() ?? '';

  useOnUpdateDashboardStreak(userId, weekDates[0], (streak) => {
    if (streak.lastActiveDate === date) {
      dialogState.open();
    }
  });

  const { data: dashboardStreaks } = useGetDashboardStreak(
    userId,
    weekDates[0]
  );

  const currentStreakCount = useMemo(
    () =>
      // Find the streak in dashboardStreaks which has lastActiveDate
      // as yesterday or today. We do this by checking the difference between
      // given date and each streaks lastActiveDate, if that is 0 or 1.
      dashboardStreaks?.find((streak) => {
        const diff = dayjs(date).diff(streak.lastActiveDate, 'day');
        return diff === 0 || diff === 1;
      })?.count ?? 0,
    [dashboardStreaks, date]
  );

  const streakDates = useMemo(
    () =>
      // Filter the weekDates array to find dates that fall within any streak.
      // This would mean, that date was part of some streak and should be
      // marked as completed
      weekDates.filter((weekDate) => {
        return dashboardStreaks?.some((streak) =>
          dayjs(weekDate).isBetween(
            streak.startDate,
            streak.lastActiveDate,
            'day',
            '[]' // Inclusive of both `startDate` and `lastActiveDate`
          )
        );
      }),
    [dashboardStreaks, weekDates]
  );

  return (
    <>
      <DashboardStreakModal
        {...bindDialog(dialogState)}
        date={date}
        streakDates={streakDates}
        currentStreakCount={currentStreakCount}
        weekDates={weekDates}
      />
      <Paper sx={{ borderRadius: 10, alignSelf: 'flex-end' }}>
        <DashboardStreakDates
          date={date}
          streakDates={streakDates}
          currentStreakCount={currentStreakCount}
          weekDates={weekDates}
        />
      </Paper>
    </>
  );
}
