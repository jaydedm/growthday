'use client';

import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { ChecklistFullCalendar } from './checklist-full-calendar';


export function ChecklistPageHeader() {
  return (
    <Box display="flex" flexDirection="row" justifyContent="space-between">
      <Typography data-testid="page-heading" variant="h5" component="h1">
        <Trans id="checklists.page-heading">Checklists</Trans>
      </Typography>
      <ChecklistFullCalendar />
    </Box>
  );
}
