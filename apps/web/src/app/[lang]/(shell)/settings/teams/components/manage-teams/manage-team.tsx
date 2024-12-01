import { Box, Typography, Unstable_Grid2 as Grid, Button } from '@mui/material';
import { Trans } from '@lingui/macro';
import { streamTeamMembers } from '../../api/read/read-server';
import { TeamMembersTable } from './team-members-table';
import { Suspense } from 'react';
import { TeamMembersTabs } from './team-members-tab';
import { ManageTeamHeader } from './manage-team-header';
import TeamMembersTableSkeleton from './team-members-table-skeleton';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { getServerQueryClient } from '@/libs/react-query/server';

export type ManageTeamProps = {
  teamId: string;
};

export async function ManageTeam({ teamId }: ManageTeamProps) {
  await streamTeamMembers(teamId);
  const queryClient = getServerQueryClient();

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <Box>
        <Typography variant="h6" component="h1" gutterBottom>
          <Trans id="settings.teams.manage.heading">GrowthDay Teams</Trans>
        </Typography>
        <Typography variant="body2">
          <Trans id="settings.teams.manage.description">
            Your team&apos;s complete GrowthDay experience, including all tools,
            live workshops, and the exclusive Teams course, is ready to empower
            high performance and growth.
          </Trans>
        </Typography>
        <ManageTeamHeader />
        <Suspense fallback={<TeamMembersTableSkeleton />}>
          <TeamMembersTable teamId={teamId} />
        </Suspense>
      </Box>
    </HydrationBoundary>
  );
}
