'use client';

import { Trans } from '@lingui/macro';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import { checklistCelebrationDialogStore } from '@/stores/checklist-celebration-dialog-store';

/**
 * A dialog confirming that a checklist has been completed by completing three checklist items.
 */
export function ChecklistCelebrationDialog() {
  const open = checklistCelebrationDialogStore.use.isOpen();

  return (
    <Dialog
      id="checklist-celebration-dialog"
      open={open}
      onClose={() => checklistCelebrationDialogStore.set.isOpen(false)}
      aria-labelledby="checklist-celebration-dialog-title"
      aria-describedby="checklist-celebration-dialog-description"
      maxWidth="sm"
      fullWidth
    >
      <DialogTitle
        id="checklist-celebration-dialog-title"
        sx={{
          fontWeight: 700,
          fontSize: '20px',
          lineHeight: '26px',
          textAlign: 'center'
        }}
      >
        <Trans id="checklist-item.celebration-dialog-title">
          Great Job!
        </Trans>
      </DialogTitle>

      <DialogContent>
        <DialogContentText
          id="checklist-celebration-dialog-description"
          sx={{
            fontSize: '16px',
            lineHeight: '24px',
            textAlign: 'center'
          }}
        >
          <Trans id="checklist-item.celebration-dialog-description">
            You made great progress today!
          </Trans>
        </DialogContentText>
      </DialogContent>

      <DialogActions
        sx={{
          display: 'flex',
          justifyContent: 'center',
          p: 2
        }}
      >
        <Button
          id="checklist-celebration-dialog-continue-button"
          variant="contained"
          color="primary"
          onClick={() => {
            analytics.track('Click', {
              element_id: 'checklist-celebration-dialog-continue-button',
              parent_id: 'Checklists',
              type: 'BUTTON'
            });
            checklistCelebrationDialogStore.set.isOpen(false)
          }}
          sx={{ width: '326px' }}
        >
          <Trans id="common.continue">Continue</Trans>
        </Button>
      </DialogActions>
    </Dialog>
  );
}
