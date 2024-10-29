import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { streamExploreMeetups } from '../api/search-server';
import { getServerQueryClient } from '@/libs/react-query/server';
import { Suspense } from 'react';
import { ExploreMeetupsList } from './components/explore-meetups-list';
import { Card, Typography } from '@mui/material';
import { Trans } from '@lingui/macro';
import { streamCurrentUserProfile } from '../../../profile/api/user-profile/read/server';
import { MeetupUpdater } from '../../../meetups/[slug]/components/details-page/meetup-updater';
import { MeetupCommunityCardListSkeleton } from '../components/meetup-community-card-skeleton';

export default async function MeetupsExplorePage() {
  await Promise.allSettled([
    streamExploreMeetups(),
    streamCurrentUserProfile()
  ]);

  const queryClient = getServerQueryClient();

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <Typography variant="h6" component={'h2'} gutterBottom>
        <Trans id="community.meetups.explore.title">Explore</Trans>
      </Typography>
      {/* Listen to all meetup updates */}
      <MeetupUpdater />
      <Suspense fallback={<MeetupCommunityCardListSkeleton />}>
        <ExploreMeetupsList />
      </Suspense>
    </HydrationBoundary>
  );
}
