'use client';

import dayjs from 'dayjs';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';
import { checklistStore } from '@/stores/checklist-store';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { checklistFormattedDate } from '@/utils/date';
dayjs.extend(utc);
dayjs.extend(timezone);

/**
 * Component for displaying the checklist calendar formatted date.
 */
export function ChecklistDate() {
  const startDate = checklistStore.use.startDate();
  const date = checklistFormattedDate(dayjs.tz(startDate));

  return (
    <Box id="checklist-date" sx={{ mt: 1 }}>
      <Typography lineHeight={'20px'} fontSize={'14px'} fontWeight={600}>
        {date}
      </Typography>
    </Box>
  );
}
