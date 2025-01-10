import { Nullable } from '@/types';
import { i18n } from '@lingui/core';
import { Box } from '@mui/material';
import Avatar from '@mui/material/Avatar';
import { SxProps, Theme } from '@mui/material/styles';
import Image from 'next/image';
import React from 'react';

interface ProfileAvatarProps {
  profileImage?: {
    url?: Nullable<string>;
    height?: Nullable<number>;
    width?: Nullable<number>;
  } | null;
  displayName?: Nullable<string>;
  size?: number;
  sx?: SxProps<Theme>;
}

export const getRandomColor = (title: string) => {
  const colors = ['#A5D8E2', '#BCA9EF', '#FFD3C0', '#EEB9D3', '#A5CFFF'];
  return colors[title.charCodeAt(0) % colors.length];
};

export const getInitials = (name: string) => {
  const nameParts = name.trim().split(' ');
  const firstInitial = nameParts[0]?.charAt(0) ?? '';

  if (nameParts.length === 1) {
    return firstInitial.toUpperCase();
  }

  const lastInitial = nameParts[nameParts.length - 1]?.charAt(0) ?? '';
  return `${firstInitial}${lastInitial}`.toUpperCase();
};

const ProfileAvatar: React.FC<ProfileAvatarProps> = ({
  profileImage,
  displayName = '',
  size = 40,
  sx
}) => {
  const hasProfileImage = !!profileImage?.url;
  const initials = getInitials(displayName ?? '');
  const backgroundColor = getRandomColor(displayName ?? '');

  return (
    <Box display="flex" alignItems="center">
      <Avatar
        sx={[
          {
            position: 'relative',
            overflow: 'hidden',
            mr: 0.5,
            ml: 0.5,
            bgcolor: hasProfileImage ? 'transparent' : backgroundColor,
            color: hasProfileImage ? 'inherit' : '#ffffff',
            width: { size },
            height: { size },
            borderRadius: '50%',
            display: { xs: 'none', md: 'flex' }
          },
          ...(Array.isArray(sx) ? sx : [sx])
        ]}
        alt={
          displayName ??
          i18n.t({
            id: 'app-header.profile-picture',
            message: 'Profile picture'
          })
        }
      >
        {hasProfileImage ? (
          <Image
            src={profileImage.url ?? ''}
            alt={displayName ?? ''}
            height={size}
            width={size}
            style={{ borderRadius: '50%' }}
          />
        ) : (
          initials
        )}
      </Avatar>
    </Box>
  );
};

export default ProfileAvatar;
