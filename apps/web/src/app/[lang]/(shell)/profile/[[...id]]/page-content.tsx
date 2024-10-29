'use client';

import { UserProfile } from '../components/user-profile';
import {
  useStreamCurrentUserProfile,
  useStreamUserProfileById
} from '../api/user-profile/read/client';
import { UserProfileLoadingSkeleton } from './skeleton';

export type ProfilePageContentWithQueryProps = {
  publicProfileId: string | null | undefined;
  ownerView?: boolean;
};

export function UserProfilePageContent({
  publicProfileId,
  ownerView: isOwner
}: ProfilePageContentWithQueryProps) {
  const { data: publicProfile, isLoading: loadingProfile } =
    useStreamUserProfileById(publicProfileId);

  const { data: currentUserProfile, isLoading: loadingCurrentProfile } =
    useStreamCurrentUserProfile();

  if (loadingProfile || loadingCurrentProfile) {
    return <UserProfileLoadingSkeleton />;
  }

  // Choose the correct data store so that local mutation updates are subscribed to
  const profile = isOwner ? currentUserProfile : publicProfile;

  if (!profile) {
    return null;
  }

  return <UserProfile profile={profile} isOwner={isOwner} />;
}
