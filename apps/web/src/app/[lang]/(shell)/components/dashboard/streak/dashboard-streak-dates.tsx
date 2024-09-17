import { FireIcon } from '@/assets/icons/dashboard/fire-icon';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import dayjs from 'dayjs';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';

export type DashboardStreakDatesProps = {
  date: string;
  currentStreakCount: number;
  weekDates: string[];
  streakDates: string[];
};

export function DashboardStreakDates({
  date,
  currentStreakCount,
  weekDates,
  streakDates
}: DashboardStreakDatesProps) {
  return (
    <Stack alignItems="center" spacing={1} pr={1} pl={2}>
      <Stack alignItems="center" spacing={0.5} py={1}>
        <Typography variant="h6" fontWeight="medium">
          {currentStreakCount}
        </Typography>
        <FireIcon />
      </Stack>
      <Divider flexItem orientation="vertical" />
      <Stack alignItems="center" spacing={1} py={1}>
        {weekDates.map((weekDate) => {
          const isCurrentDate = date === weekDate;
          const isCompleted = streakDates.includes(weekDate);
          return (
            <Button
              disableElevation
              variant={isCurrentDate && !isCompleted ? 'outlined' : 'contained'}
              color="secondary"
              sx={{
                width: 32,
                height: 32,
                minWidth: 0,
                fontWeight: 'medium',
                fontSize: 'medium'
              }}
              size="small"
              key={weekDate}
              disabled={!isCurrentDate && !isCompleted}
            >
              {dayjs(weekDate).locale('en').format('dd').slice(0, 1)}
            </Button>
          );
        })}
      </Stack>
    </Stack>
  );
}
