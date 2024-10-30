import { Box } from '@mui/material';
import Avatar from '@mui/material/Avatar';
import Image from 'next/image';
import React from 'react';

interface ProfileAvatarProps {
  profileImage?: {
    url?: string;
    height?: number;
    width?: number;
  };
  displayName?: string;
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
  displayName = ''
}) => {
  const hasProfileImage = !!profileImage?.url;
  const initials = getInitials(displayName);
  const backgroundColor = getRandomColor(displayName);

  return (
    <Box display="flex" alignItems="center">
      <Avatar
        sx={{
          position: 'relative',
          overflow: 'hidden',
          mr: 1,
          ml: 0.5,
          bgcolor: hasProfileImage ? 'transparent' : backgroundColor,
          color: hasProfileImage ? 'inherit' : '#ffffff',
          width: 40,
          height: 40
        }}
      >
        {hasProfileImage ? (
          <Image
            src={profileImage.url ?? ''}
            alt={displayName}
            layout="fill"
            height={40}
            width={40}
            objectFit="cover"
          />
        ) : (
          initials
        )}
      </Avatar>
    </Box>
  );
};

export default ProfileAvatar;
