'use client';

import { ModelSortDirection } from '@/__generated__/API';
import {
  useListChallengeProgress,
  useListChallenges
} from '@/api/challenges/list';
import { EmptyState, EmptyStateProps } from '@/components/empty-state';
import { InfiniteLoader } from '@/components/infinite-loader';
import { Loading } from '@/components/loading';
import Stack from '@mui/material/Stack';
import Grid, { Grid2Props } from '@mui/material/Unstable_Grid2';
import dayjs from 'dayjs';
import keyBy from 'lodash-es/keyBy';
import { ReactNode, useMemo } from 'react';
import { ChallengeCard } from './challenge-card';

export type ChallengeGridProps = {
  variant: 'active' | 'completed' | 'explore';
  EmptyStateProps: EmptyStateProps;
  GridProps?: Grid2Props;
};

export function ChallengeGrid({
  variant,
  EmptyStateProps,
  GridProps
}: ChallengeGridProps) {
  const currentTime = useMemo(() => dayjs().toISOString(), []);
  const challengeResult = useListChallenges();
  const challengeProgressResult = useListChallengeProgress({
    // Sort the challenge progress data:
    // - If the variant is 'completed', sort in descending order to show the most recently completed challenges first.
    // - If the variant is 'active' or 'explore', sort in ascending order to show ongoing or upcoming challenges first.
    sortDirection:
      variant === 'completed'
        ? ModelSortDirection.DESC
        : ModelSortDirection.ASC,

    // Filter the challenges based on their end time:
    // - If the variant is 'completed', only fetch challenges that have ended before the current time.
    // - For 'active' and 'explore', fetch challenges that are still ongoing or will end in the future.
    endTime: variant === 'completed' ? { lt: currentTime } : { ge: currentTime }
  });

  // Combine the loading states from both queries
  const isLoading =
    challengeResult.isLoading || challengeProgressResult.isLoading;

  // Combine the fetching states for additional pages from both queries
  const isFetchingNextPage =
    challengeResult.isFetchingNextPage ||
    challengeProgressResult.isFetchingNextPage;

  // Determine if there are more pages to load from either of the queries
  const hasNextPage =
    challengeResult.hasNextPage || challengeProgressResult.hasNextPage;

  // Combined function to fetch the next page of results
  const fetchNextPage = async () => {
    if (challengeResult.hasNextPage) {
      void challengeResult.fetchNextPage();
    }
    if (challengeProgressResult.hasNextPage) {
      void challengeProgressResult.fetchNextPage();
    }
  };

  const challengeWithProgress = useMemo(() => {
    if (isLoading) return [];

    if (variant === 'completed') {
      // If the variant is 'completed', we need to handle cases where a user might have completed
      // the same challenge multiple times. Therefore, we loop over the user's progress data
      // to account for all instances of challenge completion.

      // Create a map of challenges using their slugId as the key.
      // This map allows for quick lookup of challenges based on the progress data.
      const challengeMap = keyBy(challengeResult.data, 'slugId');

      // Map through the user's challenge progress data:
      // - For each progress entry, find the corresponding challenge using the entityId.
      // - Pair the progress entry with the associated challenge.
      return (
        challengeProgressResult.data
          ?.map((progress) => ({
            // Combine each progress entry with the corresponding challenge using the entityId.
            progress,
            challenge: challengeMap[progress.entityId]
          }))
          // Filter out any progress entries that don't have a corresponding challenge.
          // This ensures that only valid completed challenges are included in the final list.
          .filter((item) => item.challenge) ?? []
      );
    }

    // For 'active' or 'explore' variants:
    // - 'Active' should include only one active challenge progress at a time.
    // - 'Explore' should include only challenges that the user has not yet joined, meaning there should be no active progress.

    // Create a map of the user's progress using the entityId as the key.
    const challengeProgressMap = keyBy(
      challengeProgressResult.data,
      'entityId'
    );

    // Combine the challenge data with the user's progress:
    // - For each challenge, pair it with the corresponding progress entry (if any).
    const result =
      challengeResult.data?.map((challenge) => ({
        progress: challengeProgressMap[challenge.slugId],
        challenge
      })) ?? [];

    // Filter the combined results based on the variant:
    // - If the variant is 'active', filter the results to include only challenges where the user has an active progress entry.
    //   This ensures that only the currently active challenge is shown.
    // - If the variant is 'explore', filter the results to include only challenges where the user has no active progress.
    //   This ensures that only challenges that the user has not joined yet are shown.
    return variant === 'active'
      ? result.filter((item) => item.progress)
      : result.filter((item) => !item.progress);
  }, [isLoading, variant, challengeResult.data, challengeProgressResult.data]);

  if (!isLoading && !challengeWithProgress?.length) {
    return <EmptyState {...EmptyStateProps} />;
  }

  return (
    <Stack spacing={2} direction="column">
      <Grid container spacing={2}>
        {challengeWithProgress?.map(({ challenge, progress }) => (
          <Grid
            key={`${challenge.slugId}${progress ? `-${progress.id}` : ''}`}
            xs={12}
            sm={6}
            md={4}
            lg={3}
            {...GridProps}
          >
            <ChallengeCard entity={challenge} progress={progress} />
          </Grid>
        ))}
      </Grid>
      <InfiniteLoader
        py={8}
        hasMore={hasNextPage}
        loadMore={fetchNextPage}
        isLoading={isLoading || isFetchingNextPage}
      >
        <Loading />
      </InfiniteLoader>
    </Stack>
  );
}
