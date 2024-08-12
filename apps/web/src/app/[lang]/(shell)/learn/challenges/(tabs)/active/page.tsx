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
          label={<Trans id="challenges.tabActive">Active</Trans>}
        />
        <StyledTab
          // @ts-ignore
          href="/learn/challenges/completed"
          value="completed"
          label={<Trans id="challenges.tabCompleted">Completed</Trans>}
        />
      </StyledTabs>
      <ChallengeGrid
        variant="active"
        EmptyStateProps={{
          title: (
            <Trans id="challenges.activeEmptyStateTitle">
              No Active Challenges
            </Trans>
          ),
          subtitle: (
            <Trans id="challenges.activeEmptyStateSubitle">
              Explore popular challenges and join the action!
            </Trans>
          )
        }}
      />
      <Box />
      <Typography fontWeight="bold" variant="h5" component="h3">
        <Trans id="challenges.tabExplore">Explore</Trans>
      </Typography>
      <ChallengeGrid
        variant="explore"
        EmptyStateProps={{
          title: (
            <Trans id="challenges.exploreEmptyStateTitle">
              Ready to take on a new challenge?
            </Trans>
          ),
          subtitle: (
            <Trans id="challenges.exploreEmptyStateSubitle">
              We&apos;re working on a new round of challenges. Check back soon!
            </Trans>
          )
        }}
      />
    </>
  );
}
