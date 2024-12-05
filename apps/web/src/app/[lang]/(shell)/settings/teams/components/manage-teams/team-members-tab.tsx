'use client';
import React from 'react';
import {
  Box,
  Tab,
  Tabs,
  Typography,
  Button,
  useMediaQuery,
  Theme
} from '@mui/material';
import { Trans } from '@lingui/macro';
import { useGetTeam } from '../../api/read/read-client';
import { useCancelTeamMemberRenewal } from '../../api/update';
import useStableCallback from '@/hooks/use-stable-callback';
import { snackbarStore } from '@/stores/snackbar-store';
import { useLingui } from '@lingui/react';
import LoadingButton from '@mui/lab/LoadingButton';

export type TeamMembersProps = {
  selectedMemberIds: Set<string>;
  onCanceled?(): void;
};

export function TeamMembersTabs({
  selectedMemberIds,
  onCanceled
}: TeamMembersProps) {
  const { data: team } = useGetTeam();
  const lingui = useLingui();
  const membersCount = team?.usedSeats ?? 0;

  const selectedCount = selectedMemberIds.size;
  const showCancelButton = selectedCount > 0;

  const { mutateAsync: cancelRenewal, isPending: isCanceling } =
    useCancelTeamMemberRenewal();

  const onCancel = useStableCallback(async () => {
    try {
      await Promise.all(
        Array.from(selectedMemberIds).map((uuid) => cancelRenewal({ uuid }))
      );
      onCanceled?.();
      snackbarStore.set.create(
        'success',
        lingui.i18n.t({
          id: 'settings.teams.manage.renewal-canceled',
          message: `Renewal canceled`
        })
      );
    } catch {
      snackbarStore.set.create(
        'error',
        lingui.i18n.t(`error.something-went-wrong`)
      );
    }
  });

  return (
    <Box sx={{ width: '100%' }}>
      <Box
        sx={{
          borderBottom: 1,
          borderColor: 'divider',
          display: 'flex',
          justifyContent: 'space-between'
        }}
      >
        <Tabs value="team-members" aria-label="team tabs" sx={{ flex: 1 }}>
          <Tab
            sx={{ pointerEvents: 'none' }}
            value="team-members"
            label={
              <Typography>
                <Trans id="settings.teams.manage.team-members-tab">
                  Team Members ({membersCount})
                </Trans>
              </Typography>
            }
          />
        </Tabs>
        {showCancelButton && (
          <LoadingButton
            loading={isCanceling}
            variant="text"
            onClick={onCancel}
          >
            <Trans id="settings.teams.manage.cancel-renewal">
              Cancel Renewal ({selectedCount})
            </Trans>
          </LoadingButton>
        )}
      </Box>
    </Box>
  );
}
