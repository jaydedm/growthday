import { Trans } from '@lingui/macro';
import Dialog, { DialogProps } from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import Button from '@mui/material/Button';
import { MeetupSelectedSet } from '../../../api/get/query-options';
import { useEndMeetup } from '../../../api/end';
import useStableCallback from '@/hooks/use-stable-callback';
import { snackbarStore } from '@/stores/snackbar-store';
import { useLingui } from '@lingui/react';
import LoadingButton from '@mui/lab/LoadingButton';

export type EndMeetupDialogProps = DialogProps & {
  meetup: MeetupSelectedSet;
};

export function EndMeetupDialog({ meetup, ...props }: EndMeetupDialogProps) {
  const { mutateAsync: endMeetup, isPending } = useEndMeetup();
  const lingui = useLingui();

  const handleEndMeeting = useStableCallback(async () => {
    try {
      await endMeetup({ slugId: meetup.slugId });
    } catch {
      snackbarStore.set.create(
        'error',
        lingui.i18n.t(`error.something-went-wrong.`)
      );
    }
  });

  return (
    <Dialog fullWidth maxWidth="xs" {...props}>
      <DialogTitle>
        <Trans id="meetup.end.dialogTitle">End meetup?</Trans>
      </DialogTitle>
      <DialogContent>
        <DialogContentText>
          <Trans id="meetup.end.dialogContent">
            This action will immediately end the meeting and remove all
            participants. Are you sure you want to end this meetup? This cannot
            be undone.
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
          <Trans id="meetup.end.dialogCancelText">Cancel</Trans>
        </Button>
        <LoadingButton
          loading={isPending}
          color="error"
          onClick={handleEndMeeting}
          autoFocus
        >
          <Trans id="meetup.end.dialogConfirmText">Confirm</Trans>
        </LoadingButton>
      </DialogActions>
    </Dialog>
  );
}
