'use client';

import { useCleanPathname } from '@/hooks/use-clean-pathname';
import Image from 'next/image';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import celebrationImage from '../../celebration.png';
import { Trans } from '@lingui/macro';
import { useLingui } from '@lingui/react';
import { Box } from '@mui/material';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import { checklistCelebrationDialogStore } from '@/stores/checklist-celebration-dialog-store';
import { useEffect, useCallback } from 'react';

/**
 * A dialog confirming that a checklist has been completed by completing three checklist items.
 */
export function ChecklistCelebrationDialog() {
  const open = checklistCelebrationDialogStore.use.isOpen();
  const { i18n } = useLingui();
  const theme = useTheme();
  const isSmallScreen = useMediaQuery(theme.breakpoints.down('sm'));
  const pathname = useCleanPathname();
  const shouldShowDialog = pathname === '/notes';

  const resetDialog = useCallback(() => {
    if (!shouldShowDialog) {
      checklistCelebrationDialogStore.set.isOpen(false);
    }
  }, [shouldShowDialog]);

  useEffect(() => {
    resetDialog();
  }, [shouldShowDialog, resetDialog]);

  return (
    <>
      {shouldShowDialog && (
        <Dialog
          id="checklist-celebration-dialog"
          open={open}
          onClose={() => checklistCelebrationDialogStore.set.isOpen(false)}
          aria-labelledby="checklist-celebration-dialog-title"
          aria-describedby="checklist-celebration-dialog-description"
          maxWidth="sm"
          fullWidth
        >
          <Box
            display="flex"
            flexDirection="row"
            flexGrow={1}
            justifyContent="center"
            sx={{ mt: 3 }}
          >
            <Image
              src={celebrationImage}
              alt={i18n.t({
                id: 'checklist-item.celebration-dialog-image-alt',
                message: 'celebration'
              })}
              width={214}
              height={200}
              style={{
                width: isSmallScreen ? '107px' : '214px',
                height: isSmallScreen ? '100px' : '200px'
              }}
            />
          </Box>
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
                checklistCelebrationDialogStore.set.isOpen(false);
              }}
              sx={{ width: '326px' }}
            >
              <Trans id="common.continue">Continue</Trans>
            </Button>
          </DialogActions>
        </Dialog>
      )}
    </>
  );
}
