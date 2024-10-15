import {
  streamCurrentUserProfile,
  streamUserProfileById
} from '@/app/[lang]/(shell)/profile/api/user-profile/read/server';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { getServerQueryClient } from '@/libs/react-query/server';
import { ProfilePageContentWithQuery } from '@/app/[lang]/(shell)/profile/components/profile-page-content';
import { PageLayout } from '@/components/layouts/page-layout';
import { Suspense } from 'react';
import { UserProfileLoadingSkeleton } from '@/app/[lang]/(shell)/profile/components/user-profile-loading-skeleton';
import { getServerGraphqlClient } from '@/libs/amplify/server';
import { auth } from '@/auth';

/**
 * Public profile page for a given publicProfileId
 * @param id - Public profile ID of the user
 */
export default async function ProfilePageById({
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
          <ProfilePageContentWithQuery publicProfileId={publicProfileId} />
        </Suspense>
      </PageLayout>
    </HydrationBoundary>
  );
}

// User profile should be rendered with latest data everytime
export const dynamic = 'force-dynamic';
