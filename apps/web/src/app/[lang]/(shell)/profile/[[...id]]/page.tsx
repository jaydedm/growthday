import {
  streamCurrentUserProfile,
  streamUserProfileById
} from '../api/user-profile/read/server';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { getServerQueryClient } from '@/libs/react-query/server';
import { UserProfilePageContent } from './page-content';
import { PageLayout } from '@/components/layouts/page-layout';
import { Suspense } from 'react';
import { UserProfileLoadingSkeleton } from './skeleton';
import { getServerGraphqlClient } from '@/libs/amplify/server';
import { auth } from '@/auth';

export default async function UserProfilePage({
  params: { id }
}: {
  params: { id?: string[] };
}) {
  const publicProfileId = id?.at(0);

  const graphqlClient = await getServerGraphqlClient();
  const session = await auth();

  await Promise.allSettled([
    streamUserProfileById(publicProfileId, graphqlClient),
    streamCurrentUserProfile(graphqlClient, session)
  ]);

  return (
    <HydrationBoundary state={dehydrate(getServerQueryClient())}>
      <PageLayout>
        <Suspense fallback={<UserProfileLoadingSkeleton />}>
          <UserProfilePageContent
            publicProfileId={publicProfileId}
            // If URL does not contain public profile ID
            ownerView={!publicProfileId}
          />
        </Suspense>
      </PageLayout>
    </HydrationBoundary>
  );
}

// User profile should be rendered with latest data everytime
export const dynamic = 'force-dynamic';
