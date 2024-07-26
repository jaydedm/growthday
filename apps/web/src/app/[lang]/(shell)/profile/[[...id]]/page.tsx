import {
  getCurrentUserProfile,
  getUserProfileById
} from '@/app/[lang]/(shell)/profile/api/user-profile/read/server';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { getServerQueryClient } from '@/utils/react-query-server';
import { ProfilePageContentWithQuery } from '@/app/[lang]/(shell)/profile/components/profile-page-content';
import { PageLayout } from '@/components/layouts/page-layout';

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

  await Promise.allSettled([
    getUserProfileById(publicProfileId),
    getCurrentUserProfile()
  ]);

  return (
    <HydrationBoundary state={dehydrate(getServerQueryClient())}>
      <PageLayout>
        <ProfilePageContentWithQuery publicProfileId={publicProfileId} />
      </PageLayout>
    </HydrationBoundary>
  );
}

// User profile should be rendered with latest data everytime
export const dynamic = 'force-dynamic';
