'use client'

import { useLingui } from '@lingui/react';
import Tooltip from '@mui/material/Tooltip';
import { PaperIconButton } from './paper-icon-button';
import NextIcon from '@mui/icons-material/NavigateNext';
import { checklistStore } from '@/stores/checklist-store';

export function ChecklistCalendarNextButton() {
  const { i18n } = useLingui();

  return (
    <Tooltip title={i18n.t('checklist-calendar.aria.next-week')}>
      <PaperIconButton
        id="checklist-calendar-next-button"
        color="inherit"
        onClick={() => {
          analytics.track('Click', {
            element_id: 'checklist-calendar-next-button',
            parent_id: 'Checklists',
            type: 'BUTTON'
          });
          checklistStore.set.nextPage();
        }}
      >
        <NextIcon />
      </PaperIconButton>
    </Tooltip>
  );
}
