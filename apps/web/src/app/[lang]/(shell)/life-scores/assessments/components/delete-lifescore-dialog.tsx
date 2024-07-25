import { Trans } from '@lingui/macro';
import Dialog, { DialogProps } from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import Button from '@mui/material/Button';

export type LifescoreDeleteDialogProps = DialogProps & {
  onDelete?: () => void;
};

export function DeleteLifescoreDialog({
  onDelete,
  ...props
}: LifescoreDeleteDialogProps) {
  return (
    <Dialog {...props}>
      <DialogTitle>
        <Trans id="life-scores.delete-dialog.title">
          Delete Lifescore entry?
        </Trans>
      </DialogTitle>
      <DialogContent>
        <DialogContentText>
          <Trans id="life-scores.delete-dialog.content">
            Are you sure you&apos;d like to delete this Lifescore entry? This
            can&apos;t be undone.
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
          <Trans id="life-scores.delete-dialog.cancelText">Cancel</Trans>
        </Button>
        <Button color="error" onClick={onDelete} autoFocus>
          <Trans id="life-scores.delete-dialog.confirmText">
            Yes, delete entry
          </Trans>
        </Button>
      </DialogActions>
    </Dialog>
  );
}
