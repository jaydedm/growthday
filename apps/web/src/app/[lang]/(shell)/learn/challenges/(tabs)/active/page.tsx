'use client';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { ChallengeGrid } from '../../../components/challenges/challenge-grid';
import { Trans } from '@lingui/macro';
import { StyledTab, StyledTabs } from '@/components/styled-tab';

export default function ActiveChallengesPage() {
  return (
    <>
      <Box />
      <StyledTabs value="active">
        <StyledTab
          value="active"
          label={<Trans id="challenge.tabAllChallenges">All Challenges</Trans>}
        />
        <StyledTab
          // @ts-ignore
          href="/learn/challenges/completed"
          value="completed"
          label={<Trans id="challenge.tabCompleted">Completed</Trans>}
        />
      </StyledTabs>
      <ChallengeGrid
        variant="active"
        EmptyStateProps={{
          title: (
            <Trans id="challenge.activeEmptyStateTitle">
              No Active Challenges
            </Trans>
          ),
          subtitle: (
            <Trans id="challenge.activeEmptyStateSubtitle">
              We&apos;re working on a new round of challenges. Check back soon!
            </Trans>
          )
        }}
      />
    </>
  );
}
