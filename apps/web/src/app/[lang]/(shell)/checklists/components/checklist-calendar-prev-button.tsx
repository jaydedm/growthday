'use client'

import { useLingui } from '@lingui/react';
import Tooltip from '@mui/material/Tooltip';
import { PaperIconButton } from './paper-icon-button';
import PreviousIcon from '@mui/icons-material/NavigateBefore';
import { checklistStore } from '@/stores/checklist-store';

export function ChecklistCalendarPrevButton() {
  const { i18n } = useLingui();

  return (
    <Tooltip title={i18n.t('checklist-calendar.aria.previous-week')}>
      <PaperIconButton
        id="checklist-calendar-previous-button"
        color="inherit"
        onClick={() => {
          analytics.track('Click', {
            element_id: 'checklist-calendar-previous-button',
            parent_id: 'Checklists',
            type: 'BUTTON'
          });
          checklistStore.set.previousPage();
        }}
      >
        <PreviousIcon />
      </PaperIconButton>
    </Tooltip>
  );
}
