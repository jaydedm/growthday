'use client'

import dynamic from 'next/dynamic';
import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

const WeeklyCalendar = dynamic(
  () => import('./weekly-calendar'),
  { ssr: false }
);

export function Checklists() {  
  return (
    <>
      <Box sx={{ p: 3 }}>
        <Typography
          variant="h5"
          component="h1"
          sx={{
            fontSize: '18px',
            lineHeight: '26px',
            fontWeight: '600'
          }}
        >
          <Trans id="checklists.page-heading">
            Checklists
          </Trans>
        </Typography>
        <Box sx={{ mt: 2 }}>
          <WeeklyCalendar />
        </Box>
      </Box>
    </>
  )
}
