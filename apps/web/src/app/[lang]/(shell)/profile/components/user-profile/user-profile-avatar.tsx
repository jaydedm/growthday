'use client';
import { Avatar } from '@mui/material';
import {
  USER_PROFILE_AVATAR_SIZE,
  UserProfileProps
} from '@/app/[lang]/(shell)/profile/components/user-profile/user-profile-card';
import { useS3Images } from '@/hooks/use-s3-images';

export type UserProfileAvatarProps = Pick<
  UserProfileProps,
  'profile' | 'isOwner'
>;

/**
 * Avatar rendered for user profile
 * @param profile - profile information
 */
export const UserProfileAvatar = ({ profile }: UserProfileAvatarProps) => {
  const [{ data: image }] = useS3Images(profile.profileImage?.s3Key);
  const src = image?.url.href;

  return (
    <Avatar
      alt={profile.displayName ?? 'Profile picture'}
      src={src}
      sx={{
        width: USER_PROFILE_AVATAR_SIZE,
        height: USER_PROFILE_AVATAR_SIZE,
        border: (theme) =>
          `4px solid ${theme.palette.mode === 'dark' ? theme.palette.grey[500] : theme.palette.common.white}`
      }}
    />
  );
};
