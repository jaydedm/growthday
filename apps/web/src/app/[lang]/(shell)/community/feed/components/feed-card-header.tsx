import ProfileAvatar from '@/components/profile/profile-avatar';
import { TimeAgo } from '@/components/time-ago';
import { Nullable } from '@/types';
import { Stack, Typography } from '@mui/material';
import React from 'react';
import { FeedPostMenu } from './feed-post-menu';

interface CommunityFeedCardHeaderProps {
  profileImage?: {
    url?: Nullable<string>;
    width?: Nullable<number>;
    height?: Nullable<number>;
  } | null;
  displayName?: Nullable<string>;
  createdAt: string;
  setMode: (value: string) => void;
  mode: string;
  isOwner: boolean;
}

export const CommunityFeedCardHeader: React.FC<
  CommunityFeedCardHeaderProps
> = ({ profileImage, displayName, createdAt, setMode, mode, isOwner = false }) => {
  return (
    <Stack
      spacing={2}
      direction="row"
      alignItems="center"
      justifyContent="space-between"
      sx={{ padding: 1 }}
    >
      <Stack direction="row" alignItems="center" spacing={1}>
        <ProfileAvatar
          profileImage={{
            url: profileImage?.url || undefined,
            width: profileImage?.width || undefined,
            height: profileImage?.height || undefined
          }}
          displayName={displayName || ''}
        />
        <Typography variant="h4" sx={{ fontSize: '1rem', fontWeight: 600 }}>
          {displayName || 'User'}
        </Typography>
        <Typography
          variant="body1"
          sx={{
            display: {
              xs: 'inline-block',
              md: 'none'
            }
          }}
        >
          <TimeAgo time={createdAt} />
        </Typography>
      </Stack>
      <Stack alignItems="center">
        <Typography
          variant="body1"
          sx={{
            display: {
              xs: 'none',
              md: 'inline-block'
            }
          }}
        >
          <TimeAgo time={createdAt} />
        </Typography>
        {isOwner && (
          <FeedPostMenu setMode={setMode} mode={mode} />
        )}
      </Stack>
    </Stack>
  );
};
