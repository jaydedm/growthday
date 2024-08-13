'use client';

import Box from '@mui/material/Box';
import { ChallengeGrid } from '../../../components/challenges/challenge-grid';
import { Trans } from '@lingui/macro';
import { StyledTab, StyledTabs } from '@/components/styled-tab';

export default function CompletedChallengesPage() {
  return (
    <>
      <Box />
      <StyledTabs value="completed">
        <StyledTab
          // @ts-ignore
          href="/learn/challenges/active"
          value="active"
          label={<Trans id="challenge.tabAllChallenges">All Challenges</Trans>}
        />
        <StyledTab
          value="completed"
          label={<Trans id="challenge.tabCompleted">Completed</Trans>}
        />
      </StyledTabs>
      <ChallengeGrid
        variant="completed"
        EmptyStateProps={{
          title: (
            <Trans id="challenge.completedEmptyStateTitle">
              No Completed Challenges
            </Trans>
          ),
          subtitle: (
            <Trans id="challenge.completedEmptyStateSubtitle">
              Finish a challenge to see your accomplishments here!
            </Trans>
          )
        }}
      />
    </>
  );
}
