import { Trans } from '@lingui/macro';
import LoadingButton from '@mui/lab/LoadingButton';
import Button from '@mui/material/Button';
import Dialog, { DialogProps } from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import { MouseEvent, ReactNode } from 'react';

export type AlertDialogProps = Omit<DialogProps, 'title'> & {
  title: ReactNode;
  description: ReactNode;
  loading?: boolean;
  cancelText?: ReactNode;
  confirmText?: ReactNode;
  onConfirm?: () => void;
  hideActions?: boolean;
};

export function AlertDialog({
  title,
  description,
  loading,
  cancelText,
  confirmText,
  onConfirm,
  hideActions,
  ...dialogProps
}: AlertDialogProps) {
  const handleClose = (event: MouseEvent<HTMLButtonElement>) => {
    dialogProps.onClose?.(event, 'backdropClick');
  };
  const handleConfirm = (event: MouseEvent<HTMLButtonElement>) => {
    onConfirm?.();
    handleClose(event);
  };

  return (
    <Dialog
      {...dialogProps}
      aria-labelledby="alert-dialog-title"
      aria-describedby="alert-dialog-description"
    >
      <DialogTitle id="alert-dialog-title">{title}</DialogTitle>
      <DialogContent>
        <DialogContentText id="alert-dialog-description">
          {description}
        </DialogContentText>
      </DialogContent>
      {!hideActions && (
        <DialogActions>
          <Button variant="text" size="small" onClick={handleClose}>
            {cancelText || <Trans id="common.alert.cencelText">Cancel</Trans>}
          </Button>
          <LoadingButton loading={loading} onClick={handleConfirm} autoFocus>
            {confirmText || (
              <Trans id="common.alert.confirmText">Confirm</Trans>
            )}
          </LoadingButton>
        </DialogActions>
      )}
    </Dialog>
  );
}
