import {
  getCurrentUserProfile,
  getUserProfileById
} from '@/app/[lang]/(shell)/profile/api/user-profile/read/server';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { getServerQueryClient } from '@/utils/react-query-server';
import { ProfilePageContent } from '@/app/[lang]/(shell)/profile/components/profile-page-content';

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
  const [publicProfileResponse, currentProfileResponse] =
    await Promise.allSettled([
      getUserProfileById(publicProfileId),
      getCurrentUserProfile()
    ]);

  const publicProfile =
    publicProfileResponse.status === 'fulfilled'
      ? publicProfileResponse.value
      : null;
  const currentUserProfile =
    currentProfileResponse.status === 'fulfilled'
      ? currentProfileResponse.value
      : null;

  return (
    <HydrationBoundary state={dehydrate(getServerQueryClient())}>
      {publicProfile ? (
        <ProfilePageContent
          profile={publicProfile}
          isOwner={
            !!publicProfile.publicProfileId &&
            publicProfile.publicProfileId ===
              currentUserProfile?.publicProfileId
          }
        />
      ) : currentUserProfile ? (
        <ProfilePageContent profile={currentUserProfile} isOwner />
      ) : null}
    </HydrationBoundary>
  );
}
