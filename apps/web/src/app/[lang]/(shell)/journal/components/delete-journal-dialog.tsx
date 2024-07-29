import { Trans } from '@lingui/macro';
import Dialog, { DialogProps } from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import Button from '@mui/material/Button';

export type JournalDeleteDialogProps = DialogProps & {
  onDelete?: () => void;
};

export function DeleteJournalDialog({
  onDelete,
  ...props
}: JournalDeleteDialogProps) {
  return (
    <Dialog fullWidth maxWidth="xs" {...props}>
      <DialogTitle>
        <Trans id="journal.delete.dialogTitle">Delete journal entry?</Trans>
      </DialogTitle>
      <DialogContent>
        <DialogContentText>
          <Trans id="journal.delete.dialogContent">
            Are you sure you want to delete this? This action can&apos;t be
            undone.
          </Trans>
        </DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button
          color="inherit"
          variant="text"
          size="small"
          onClick={() => props.onClose?.({}, 'backdropClick')}
        >
          <Trans id="journal.delete.dialogCancelText">Cancel</Trans>
        </Button>
        <Button color="error" onClick={onDelete} autoFocus>
          <Trans id="journal.delete.dialogConfirmText">Yes, delete entry</Trans>
        </Button>
      </DialogActions>
    </Dialog>
  );
}
