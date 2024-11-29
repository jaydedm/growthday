'use client';

import { UserProfileProps } from '../types';
import { AspectRatio } from '@/components/aspect-ratio';
import { Typography, Card, CardContent, Box } from '@mui/material';
import Stack from '@mui/material/Stack';
import dayjs from 'dayjs';
import { Trans } from '@lingui/macro';
import {
  USER_PROFILE_COVER_ASPECT_RATIO,
  USER_PROFILE_AVATAR_SIZE
} from '../constants';
import { UserProfileAvatar, UserProfileAvatarRef } from './user-profile-avatar';
import { UserProfileCover, UserProfileCoverRef } from './user-profile-cover';
import { UserProfileBio } from './user-profile-bio';
import { UserProfileSocialLinks } from './user-profile-social-links';
import useStableCallback from '@/hooks/use-stable-callback';
import { useRef } from 'react';
import { UserProfileEditMenu } from './user-profile-edit-menu';

export function UserProfile({ profile, isOwner }: UserProfileProps) {
  const avatarRef = useRef<UserProfileAvatarRef>(null);
  const editAvatar = useStableCallback(() => {
    avatarRef.current?.edit();
  });

  const coverRef = useRef<UserProfileCoverRef>(null);
  const editCover = useStableCallback(() => {
    coverRef.current?.edit();
  });

  const formattedStriverSince = dayjs(profile.createdAt).tz().format('YYYY');

  return (
    <Card>
      <Box position="relative">
        {isOwner && (
          <UserProfileEditMenu
            profile={profile}
            onEditProfilePicture={editAvatar}
            onEditCover={editCover}
          />
        )}
        <AspectRatio ratio={USER_PROFILE_COVER_ASPECT_RATIO}>
          <UserProfileCover
            ref={coverRef}
            profile={profile}
            isOwner={isOwner}
          />
        </AspectRatio>
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          alignItems={{ xs: 'center', md: 'flex-end' }}
          spacing={0}
          position="relative"
          sx={{
            zIndex: 1,
            marginTop: `-${USER_PROFILE_AVATAR_SIZE / 2}px`,
            marginLeft: { md: 2 }
          }}
        >
          <Box position="relative">
            <UserProfileAvatar
              ref={avatarRef}
              profile={profile}
              isOwner={isOwner}
            />
          </Box>
          <Box
            mt={{ xs: 1, md: 0 }}
            mb={1}
            ml={{
              xs: 0,
              md: 1
            }}
          >
            <Typography
              noWrap
              variant="h5"
              component="div"
              sx={{ textAlign: { xs: 'center', md: 'start' } }}
            >
              {profile.displayName}
            </Typography>
            <Typography
              noWrap
              variant="subtitle1"
              color="text.secondary"
              sx={{ textAlign: { xs: 'center', md: 'start' } }}
            >
              <Trans id={'user-profile.striving-since-text'}>
                Striving since {formattedStriverSince}
              </Trans>
            </Typography>
          </Box>
        </Stack>
      </Box>
      <CardContent>
        <UserProfileBio profile={profile} isOwner={isOwner} />
        <UserProfileSocialLinks profile={profile} isOwner={isOwner} />
      </CardContent>
    </Card>
  );
}
