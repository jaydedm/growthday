import { Trans } from '@lingui/macro';
import Button from '@mui/material/Button';
import Dialog, { DialogProps } from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import { ReactNode } from 'react';

export type DeleteDialogProps = DialogProps & {
  onDelete?: () => void;
  dialogTitle?: ReactNode;
  dialogContent?: ReactNode;
  confirmText?: ReactNode;
  cancelText?: ReactNode;
};

export function DeleteDialog({
  onDelete,
  dialogTitle = <Trans id="delete.dialogTitle">Delete item?</Trans>,
  dialogContent = (
    <Trans id="delete.dialogContent">
      Are you sure you want to delete this? This action can&apos;t be undone.
    </Trans>
  ),
  confirmText = <Trans id="delete.dialogConfirmText">Yes, delete</Trans>,
  cancelText = <Trans id="delete.dialogCancelText">Cancel</Trans>,
  ...props
}: DeleteDialogProps) {
  return (
    <Dialog fullWidth maxWidth="xs" {...props}>
      <DialogTitle>{dialogTitle}</DialogTitle>
      <DialogContent>
        <DialogContentText>{dialogContent}</DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button
          color="inherit"
          variant="text"
          size="small"
          onClick={() => props.onClose?.({}, 'backdropClick')}
        >
          {cancelText}
        </Button>
        <Button color="error" onClick={onDelete} autoFocus>
          {confirmText}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
