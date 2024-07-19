import { UserProfileCard } from './user-profile/user-profile-card';
import { UserProfileSelectionSetResponse } from '@/app/[lang]/(shell)/profile/api/user-profile/read/query-options';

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
