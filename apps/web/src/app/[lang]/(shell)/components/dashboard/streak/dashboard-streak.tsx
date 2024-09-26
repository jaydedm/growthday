import Paper from '@mui/material/Paper';
import { DashboardStreakDates } from './dashboard-streak-dates';
import { DashboardStreakModal } from './dashboard-streak-modal';

export type DashboardStreakProps = {
  date: string;
  weekDates: string[];
};

export function DashboardStreak({ date, weekDates }: DashboardStreakProps) {
  return (
    <>
      <DashboardStreakModal date={date} weekDates={weekDates} />
      <Paper sx={{ borderRadius: 10, alignSelf: 'flex-end' }}>
        <DashboardStreakDates date={date} weekDates={weekDates} />
      </Paper>
    </>
  );
}
