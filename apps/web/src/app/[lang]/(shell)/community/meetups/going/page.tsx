import { getServerQueryClient } from '@/libs/react-query/server';
import { HydrationBoundary, dehydrate } from '@tanstack/react-query';
import { Suspense } from 'react';
import { MeetupUpdater } from '../../../meetups/[slug]/components/details-page/meetup-updater';
import { streamCurrentUserProfile } from '../../../profile/api/user-profile/read/server';
import { streamGoingMeetups } from '../api/search-server';
import { GoingMeetupList } from './components/going-meetups-list';
import { MeetupCommunityCardListSkeleton } from '../components/meetup-community-card-skeleton';

export default async function MeetupsGoingPage() {
  await Promise.allSettled([streamGoingMeetups(), streamCurrentUserProfile()]);

  const queryClient = getServerQueryClient();

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      {/* Listen to all meetup updates */}
      <MeetupUpdater />
      <Suspense fallback={<MeetupCommunityCardListSkeleton />}>
        <GoingMeetupList />
      </Suspense>
    </HydrationBoundary>
  );
}
