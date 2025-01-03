/* eslint-disable react/display-name */
'use client';

import React, { useCallback, useMemo, useState } from 'react';
import { useStreamTeamMembers } from '../../api/read/read-client';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  Box,
  Skeleton,
  Checkbox
} from '@mui/material';
import { Trans } from '@lingui/macro';
import emptyState from '../../assets/team-empty.png';
import { AspectRatio } from '@/components/aspect-ratio';
import Image from 'next/image';
import { TableVirtuoso, TableComponents } from 'react-virtuoso';
import { TeamMember } from '../../api/read/query-options';
import { TeamSubscriptionState } from '@/__generated__/API';
import useStableCallback from '@/hooks/use-stable-callback';
import { TeamMembersTabs } from './team-members-tab';

function TeamMembersTableEmpty() {
  return (
    <Box
      display={'flex'}
      alignItems={'center'}
      justifyContent={'center'}
      flexDirection={'column'}
      my={6}
    >
      <Box width={112} mb={3}>
        <AspectRatio ratio={[1, 1]}>
          <Image src={emptyState} alt="No team members" fill />
        </AspectRatio>
      </Box>
      <Typography variant="h6" component={'h2'} align="center" gutterBottom>
        <Trans id="settings.teams.manage.empty.title">
          Invite your first team member
        </Trans>
      </Typography>
      <Typography variant="body1" align="center">
        <Trans id="settings.teams.manage.empty.subtitle">
          Invite yourself if you wish to be on the team
        </Trans>
      </Typography>
    </Box>
  );
}

export type TeamMembersTableProps = {
  teamId: string;
};

type TeamMemberTableContext = {
  hasNextPage?: boolean;
  onSelectAll: (checked: boolean) => void;
  selectionState: boolean | 'indeterminate';
};

const VirtuosoTableComponents: TableComponents<
  TeamMember,
  TeamMemberTableContext
> = {
  Scroller: React.forwardRef<HTMLDivElement>((props, ref) => (
    <TableContainer {...props} ref={ref} />
  )),
  Table: (props) => <Table {...props} />,
  TableHead: React.forwardRef<HTMLTableSectionElement>((props, ref) => (
    <TableHead {...props} ref={ref} />
  )),

  TableRow,
  TableBody: React.forwardRef<HTMLTableSectionElement>((props, ref) => (
    <TableBody {...props} ref={ref} />
  ))
};

export type SelectedTeamMember = Pick<TeamMember, 'id' | 'email'>;

export function TeamMembersTable({ teamId }: TeamMembersTableProps) {
  const {
    data: members,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage
  } = useStreamTeamMembers(teamId);

  const [selectedMembers, setSelectedMembers] = useState<
    Map<string, SelectedTeamMember>
  >(new Map());

  const toggleMemberSelection = useStableCallback(
    (selectedMember: SelectedTeamMember) => {
      setSelectedMembers((prev) => {
        const id = selectedMember.id;
        const newMap = new Map(prev);
        if (newMap.has(id)) {
          newMap.delete(id);
        } else {
          newMap.set(id, selectedMember);
        }
        return newMap;
      });
    }
  );

  const handleSelectAll = useStableCallback((checked: boolean) => {
    if (checked) {
      setSelectedMembers(
        new Map(
          members
            .filter(
              (member) =>
                !member.isProcessing &&
                member.subscriptionState !== TeamSubscriptionState.CANCELED
            )
            .map((member) => [
              member.id,
              { id: member.id, email: member.email }
            ])
        )
      );
    } else {
      setSelectedMembers(new Map());
    }
  });

  const unselectAll = useStableCallback(() => setSelectedMembers(new Map()));

  const selectableMembers = useMemo(
    () =>
      members.filter(
        (member) =>
          !member.isProcessing &&
          member.subscriptionState !== TeamSubscriptionState.CANCELED
      ).length,
    [members]
  );

  const fixedHeaderContent = useCallback(
    () => (
      <TableRow>
        <TableCell padding="checkbox">
          <Checkbox
            color="primary"
            indeterminate={
              selectedMembers.size > 0 &&
              selectedMembers.size < selectableMembers
            }
            checked={
              selectedMembers.size > 0 &&
              selectedMembers.size === selectableMembers
            }
            onChange={(_, checked) => handleSelectAll(checked)}
          />
        </TableCell>
        <TableCell variant="head">
          <Trans id="settings.teams.manage.firstName">First Name</Trans>
        </TableCell>
        <TableCell variant="head">
          <Trans id="settings.teams.manage.lastName">Last Name</Trans>
        </TableCell>
        <TableCell variant="head">
          <Trans id="settings.teams.manage.email">Email</Trans>
        </TableCell>
      </TableRow>
    ),
    [handleSelectAll, selectableMembers, selectedMembers.size]
  );

  const rowContent = useStableCallback((index: number, member: TeamMember) => {
    const isCanceled =
      member.subscriptionState === TeamSubscriptionState.CANCELED;
    const isProcessing = !!member.isProcessing;
    const isDisabled = isCanceled || !!isProcessing;
    const labelId = `team-member-${index}`;
    const isSelected = selectedMembers.has(member.id);

    return (
      <>
        <TableCell sx={{ borderBottom: 'none' }} padding="checkbox">
          <Checkbox
            disabled={isDisabled}
            color="primary"
            checked={isSelected}
            onChange={() => toggleMemberSelection(member)}
            inputProps={{
              'aria-labelledby': labelId
            }}
          />
        </TableCell>
        <TableCell
          sx={[
            { borderBottom: 'none' },
            isDisabled && { color: 'text.secondary', fontStyle: 'italic' }
          ]}
        >
          {member.firstName}
        </TableCell>
        <TableCell
          sx={[
            { borderBottom: 'none' },
            isDisabled && { color: 'text.secondary', fontStyle: 'italic' }
          ]}
        >
          {member.lastName}
        </TableCell>
        <TableCell
          id={labelId}
          sx={[
            { borderBottom: 'none' },
            isDisabled && { color: 'text.secondary', fontStyle: 'italic' }
          ]}
        >
          {member.email}
          {isCanceled ? (
            <Box component="span" ml={1}>
              (<Trans id="settings.teams.manage.canceled">Canceled</Trans>)
            </Box>
          ) : isProcessing ? (
            <Box component="span" ml={1}>
              (<Trans id="settings.teams.manage.processing">processing</Trans>)
            </Box>
          ) : null}
        </TableCell>
      </>
    );
  });

  if (members.length === 0) {
    return <TeamMembersTableEmpty />;
  }

  return (
    <>
      <TeamMembersTabs
        teamId={teamId}
        selectedMembers={selectedMembers}
        onCanceled={unselectAll}
      />
      <Box my={2} border={'solid'} borderColor={'divider'} borderRadius={1}>
        <TableVirtuoso
          data={members}
          components={VirtuosoTableComponents}
          itemContent={rowContent}
          fixedHeaderContent={fixedHeaderContent}
          endReached={() => {
            if (hasNextPage && !isFetchingNextPage) {
              fetchNextPage();
            }
          }}
          useWindowScroll
        />
        {hasNextPage && (
          <Box p={2}>
            <Skeleton variant="text" sx={{ fontSize: 16 }} />
          </Box>
        )}
      </Box>
    </>
  );
}
