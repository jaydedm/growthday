'use client';
import { UserProfileCard } from './user-profile/user-profile-card';
import { UserProfileSelectionSetResponse } from '@/app/[lang]/(shell)/profile/api/user-profile/read/query-options';
import {
  useGetCurrentUserProfile,
  useGetUserProfileById
} from '@/app/[lang]/(shell)/profile/api/user-profile/read/client';
import { UserProfileLoadingSkeleton } from '@/app/[lang]/(shell)/profile/components/user-profile-loading-skeleton';

export type ProfilePageContentProps = {
  profile: UserProfileSelectionSetResponse | null | undefined;
  isOwner?: boolean;
};

/**
 * Component to render content of user profile. Shared by any pages that display user profile
 * @param profile - user profile
 * @param isOwner - indicated whether the profile can be edited
 */
export function ProfilePageContent({
  profile,
  isOwner
}: ProfilePageContentProps) {
  if (!profile) {
    return null;
  }

  return (
    <>
      <UserProfileCard profile={profile} isOwner={isOwner} />
    </>
  );
}

export type ProfilePageContentWithQueryProps = {
  publicProfileId: string | null | undefined;
};

/**
 * Component to fetch profile from react-query hooks and render profile page content
 * Required to subscribe to updates in react query store
 */
export function ProfilePageContentWithQuery({
  publicProfileId
}: ProfilePageContentWithQueryProps) {
  const { data: publicProfile, isLoading: loadingProfile } =
    useGetUserProfileById(publicProfileId);
  const { data: currentUserProfile, isLoading: loadingCurrentProfile } =
    useGetCurrentUserProfile();

  if (loadingProfile || loadingCurrentProfile) {
    return <UserProfileLoadingSkeleton />;
  }

  return (
    <>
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
    </>
  );
}
