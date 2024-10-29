import { Avatar, AvatarProps } from '@mui/material';
import { UserProfileSelectionSetResponse } from '../api/user-profile/read/query-options';

export type UserAvatarProps = Partial<
  Pick<UserProfileSelectionSetResponse, 'profileImage' | 'displayName'>
> &
  Omit<AvatarProps, 'src' | 'alt'>;

export function UserAvatar({
  profileImage,
  displayName,
  ...props
}: UserAvatarProps) {
  return <Avatar alt={displayName ?? ''} src={profileImage?.url} {...props} />;
}
