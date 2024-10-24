import { USER_PROFILE_AVATAR_SIZE } from '../constants';
import AddAPhotoOutlinedIcon from '@mui/icons-material/AddAPhotoOutlined';
import { Avatar } from '@mui/material';
import { UserProfileProps } from '../types';

export type UserProfileImageProps = UserProfileProps;

export function UserProfileAvatar({ profile, isOwner }: UserProfileImageProps) {
  const src = profile.profileImage?.url ?? '';

  return (
    <Avatar
      src={src}
      alt={profile.displayName ?? ''}
      sx={{
        width: USER_PROFILE_AVATAR_SIZE,
        height: USER_PROFILE_AVATAR_SIZE,
        backgroundColor: (theme) => theme.palette.grey[100],
        border: (theme) => `1px dashed ${theme.palette.primary.main}`
      }}
    >
      <AddAPhotoOutlinedIcon color="primary" fontSize="large" />
    </Avatar>
  );
}
