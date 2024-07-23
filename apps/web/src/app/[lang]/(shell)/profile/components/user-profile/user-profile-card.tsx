import { Typography, Card, CardContent, Box } from '@mui/material';
import { UserProfileSelectionSetResponse } from '@/app/[lang]/(shell)/profile/api/user-profile/read/query-options';
import dayjs from 'dayjs';
import { UserProfileBio } from '@/app/[lang]/(shell)/profile/components/user-profile/user-profile-bio';
import { Trans } from '@lingui/macro';
import {
  USER_PROFILE_AVATAR_SIZE,
  UserProfileAvatar,
  UserProfileAvatarRef
} from '@/app/[lang]/(shell)/profile/components/user-profile/user-profile-avatar';
import { UserProfileEditMenu } from '@/app/[lang]/(shell)/profile/components/user-profile/user-profile-edit-menu';
import { useRef } from 'react';
import useStableCallback from '@/hooks/use-stable-callback';
import {
  USER_PROFILE_COVER_ASPECT_RATIO,
  UserProfileCover,
  UserProfileCoverRef
} from '@/app/[lang]/(shell)/profile/components/user-profile/user-profile-cover';
import { UserProfileSocialLinks } from '@/app/[lang]/(shell)/profile/components/user-profile/user-profile-social-links';

export type UserProfileProps = {
  profile: UserProfileSelectionSetResponse;
  isOwner?: boolean;
};

/**
 * Component to render public user profile
 * @param profile - user profile information
 * @param isOwner - prop to indicate the card is rendered for the owner. Enables edit functionalities
 */
export function UserProfileCard({ profile, isOwner }: UserProfileProps) {
  const avatarRef = useRef<UserProfileAvatarRef>(null);
  const editAvatar = useStableCallback(() => {
    avatarRef.current?.edit();
  });

  const coverRef = useRef<UserProfileCoverRef>(null);
  const editCover = useStableCallback(() => {
    coverRef.current?.edit();
  });

  return (
    <Card>
      <Box position={'relative'}>
        <Box
          position={'relative'}
          sx={{
            aspectRatio: USER_PROFILE_COVER_ASPECT_RATIO,
            userSelect: 'none'
          }}
        >
          {isOwner && (
            <UserProfileEditMenu
              profile={profile}
              onEditProfilePicture={editAvatar}
              onEditCover={editCover}
            />
          )}
          <UserProfileCover
            ref={coverRef}
            profile={profile}
            isOwner={isOwner}
          />
        </Box>
        <Box
          display={'flex'}
          gap={1}
          position={'relative'}
          sx={{
            zIndex: 1,
            marginTop: `-${USER_PROFILE_AVATAR_SIZE / 2}px`,
            flexDirection: { xs: 'column', md: 'row' },
            alignItems: { xs: 'flex-start', md: 'flex-end' },
            marginLeft: {
              xs: `calc(50% - ${USER_PROFILE_AVATAR_SIZE / 2}px)`,
              md: 2
            }
          }}
        >
          <UserProfileAvatar
            ref={avatarRef}
            profile={profile}
            isOwner={isOwner}
          />
          <Box mb={2}>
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
                Striving since {dayjs(profile.createdAt).tz().format('YYYY')}
              </Trans>
            </Typography>
          </Box>
        </Box>
      </Box>
      <CardContent>
        <UserProfileBio profile={profile} isOwner={isOwner} />
        <UserProfileSocialLinks profile={profile} isOwner={isOwner} />
      </CardContent>
    </Card>
  );
}
