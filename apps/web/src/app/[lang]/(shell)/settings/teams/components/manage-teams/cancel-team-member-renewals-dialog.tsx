import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  List,
  ListItem,
  ListItemText,
  Typography,
  DialogProps
} from '@mui/material';
import { useCancelTeamMemberRenewals } from '../../api/update';
import { Trans } from '@lingui/macro';
import { SelectedTeamMember } from './team-members-table';
import useStableCallback from '@/hooks/use-stable-callback';
import { snackbarStore } from '@/stores/snackbar-store';
import { useLingui } from '@lingui/react';
import { grey } from '@mui/material/colors';
import LoadingButton from '@mui/lab/LoadingButton';

export type CancelRenewalDialogProps = DialogProps & {
  membersToCancel: SelectedTeamMember[];
  teamId: string;
  onCanceled?(): void;
};

export const CancelRenewalDialog: React.FC<CancelRenewalDialogProps> = ({
  membersToCancel,
  onCanceled,
  teamId,
  ...props
}) => {
  const { mutateAsync: cancelRenewals, isPending: cancelLoading } =
    useCancelTeamMemberRenewals();
  const lingui = useLingui();

  const close = useStableCallback(() => {
    props.onClose?.({}, 'backdropClick');
  });

  const handleConfirm = useStableCallback(async () => {
    try {
      const uuids = membersToCancel.map((member) => member.uuid);
      await cancelRenewals({ uuids, teamId });
      onCanceled?.();
    } catch {
      snackbarStore.set.create(
        'error',
        lingui.i18n.t('error.something-went-wrong')
      );
    }
  });

  return (
    <Dialog maxWidth="md" fullWidth {...props}>
      <DialogTitle>
        <Trans id="settings.teams.manage.cancel-renewal-title">
          Cancel Renewal?
        </Trans>
      </DialogTitle>
      <DialogContent>
        <Typography gutterBottom>
          <Trans id="settings.teams.manage.cancel-renewal-description">
            The following emails will be removed:
          </Trans>
        </Typography>
        <List sx={{ backgroundColor: 'background.default', borderRadius: 1 }}>
          {membersToCancel.map((member) => (
            <ListItem sx={{ py: 0 }} key={member.uuid}>
              <ListItemText color="secondary" primary={member.email} />
            </ListItem>
          ))}
        </List>
      </DialogContent>
      <DialogActions>
        <Button variant="text" onClick={close}>
          <Trans id="settings.teams.manage.cancel-renewal-cancel">Cancel</Trans>
        </Button>
        <LoadingButton
          loading={cancelLoading}
          onClick={handleConfirm}
          color="primary"
        >
          <Trans id="settings.teams.manage.cancel-renewal-confirm">
            Confirm
          </Trans>
        </LoadingButton>
      </DialogActions>
    </Dialog>
  );
};
