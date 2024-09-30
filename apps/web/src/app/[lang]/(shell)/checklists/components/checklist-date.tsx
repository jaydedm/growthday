'use client';

import { checklistStore } from '@/stores/checklist-store';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { checklistFormattedDate } from '@/utils/date';

/**
 * Component for displaying the checklist calendar formatted date.
 */
export function ChecklistDate() {
  const startDate = checklistStore.use.startDate();
  const date = checklistFormattedDate(startDate);

  return (
    <Box id="checklist-date" sx={{ mt: 1 }}>
      <Typography lineHeight={'20px'} fontSize={'14px'} fontWeight={600}>
        {date}
      </Typography>
    </Box>
  );
}
