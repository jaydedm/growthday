'use client';
import React, { useMemo } from 'react';
import { Box, Tab, Tabs, Typography, Button } from '@mui/material';
import { Trans } from '@lingui/macro';
import { useGetTeam } from '../../api/read/read-client';
import useStableCallback from '@/hooks/use-stable-callback';
import { SelectedTeamMember } from './team-members-table';
import { CancelRenewalDialog } from './cancel-team-member-renewals-dialog';
import { bindDialog, usePopupState } from 'material-ui-popup-state/hooks';

export type TeamMembersTabsProps = {
  selectedMembers: Map<string, SelectedTeamMember>;
  teamId: string;
  onCanceled?(): void;
};

export function TeamMembersTabs({
  selectedMembers,
  onCanceled,
  teamId
}: TeamMembersTabsProps) {
  const { data: team } = useGetTeam();
  const membersCount = team?.usedSeats ?? 0;

  const selectedCount = selectedMembers.size;
  const showCancelButton = selectedCount > 0;

  const dialogState = usePopupState({ variant: 'dialog' });
  const onCancel = useStableCallback(async () => {
    dialogState.open();
  });

  const afterCancel = useStableCallback(() => {
    dialogState.close();
    onCanceled?.();
  });

  const membersToCancel = useMemo(
    () => Array.from(selectedMembers.values()),
    [selectedMembers]
  );

  return (
    <>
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
            <Button variant="text" onClick={onCancel}>
              <Trans id="settings.teams.manage.cancel-renewal">
                Cancel Renewal ({selectedCount})
              </Trans>
            </Button>
          )}
        </Box>
      </Box>
      <CancelRenewalDialog
        teamId={teamId}
        onCanceled={afterCancel}
        membersToCancel={membersToCancel}
        {...bindDialog(dialogState)}
      />
    </>
  );
}
