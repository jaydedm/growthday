'use client'

import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import { ChecklistCalendar } from './components/checklist-calendar';
import { ChecklistListLoading } from './components/checklist-list-loading';

export default function Loading() {
  return (
    <>
      <Box display="flex" flexDirection="row" justifyContent="space-between">
        <Typography data-testid="page-heading" variant="h5" component="h1" sx={{ marginTop: '-16px' }}>
          <Trans id="checklists.page-heading">Checklists</Trans>
        </Typography>
      </Box>

      <ChecklistCalendar />

      <Paper sx={{ mt: 2, borderRadius: 1, padding: '20px', minHeight: '210px' }}>
        <ChecklistListLoading />
      </Paper>
    </>
  )
}