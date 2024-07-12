'use client';

import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import { PageHeading } from '@/components/layouts/page-heading';
import { ChecklistCalendarHeader } from './checklist-calendar-header';
import { ChecklistCalendar } from './checklist-calendar';
import { ChecklistList } from './checklist-list';

/**
 * Component for displaying the checklists page.
 *
 * @returns {JSX.Element} The checklists page component.
 */
export function Checklists(): JSX.Element {
  return (
    <Box>
      {/* Header section with page heading and calendar button */}
      <Box display="flex" flexDirection="row" justifyContent="space-between">
        <PageHeading data-testid="page-heading" component="h1">
          <Trans id="checklists.page-heading">Checklists</Trans>
        </PageHeading>
        <ChecklistCalendarHeader />
      </Box>
      {/* Main content section with todo calendar and todo list */}
      <Box>
        <ChecklistCalendar />
        <ChecklistList />
      </Box>
    </Box>
  );
}
