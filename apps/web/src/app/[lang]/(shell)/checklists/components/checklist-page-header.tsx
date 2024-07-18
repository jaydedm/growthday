'use client';

import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import { PageHeading } from '@/components/layouts/page-heading';
import { ChecklistFullCalendar } from './checklist-full-calendar';

export function ChecklistPageHeader() {
  return (
    <Box display="flex" flexDirection="row" justifyContent="space-between">
      <PageHeading data-testid="page-heading" component="h1">
        <Trans id="checklists.page-heading">Checklists</Trans>
      </PageHeading>
      <ChecklistFullCalendar />
    </Box>
  );
}
