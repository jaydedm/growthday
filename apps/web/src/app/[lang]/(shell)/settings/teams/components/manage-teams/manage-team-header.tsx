'use client';
import { Trans } from '@lingui/macro';
import { PlayArrowOutlined, Add } from '@mui/icons-material';
import { Unstable_Grid2 as Grid, Typography, Button } from '@mui/material';
import { useGetTeam } from '../../api/read/read-client';
import { InviteTeamMembersDialog } from './invite-member-dialog';
import {
  bindDialog,
  bindTrigger,
  usePopupState
} from 'material-ui-popup-state/hooks';

export function ManageTeamHeader() {
  const { data: team } = useGetTeam();
  const dialogState = usePopupState({ variant: 'dialog' });

  if (!team) {
    return null;
  }

  const seats = (team.totalSeats ?? 0) - (team.usedSeats ?? 0);

  return (
    <>
      <InviteTeamMembersDialog
        teamId={team.id}
        availableSeats={seats}
        {...bindDialog(dialogState)}
      />
      <Grid
        container
        alignItems="center"
        rowSpacing={2}
        columnSpacing={2}
        sx={{
          my: 3,
          p: { xs: 2, sm: 3 },
          bgcolor: 'background.default',
          borderRadius: 1
        }}
      >
        <Grid xs={12} flex={1}>
          <Typography sx={{ textAlign: { xs: 'center', md: 'start' } }}>
            <Trans id="settings.teams.manage.seat-count">
              {seats} seats available
            </Trans>
          </Typography>
        </Grid>
        <Grid xs={12} md={'auto'}>
          <Button
            href={'/learn/courses/teams'}
            fullWidth
            variant="outlined"
            startIcon={<PlayArrowOutlined />}
          >
            <Trans id="settings.teams.manage.watch-course">View Course</Trans>
          </Button>
        </Grid>
        <Grid xs={12} md={'auto'}>
          <Button
            {...bindTrigger(dialogState)}
            fullWidth
            variant="contained"
            color="primary"
            startIcon={<Add />}
          >
            <Trans id="settings.teams.manage.invite-cta">Invite Members</Trans>
          </Button>
        </Grid>
      </Grid>
    </>
  );
}
