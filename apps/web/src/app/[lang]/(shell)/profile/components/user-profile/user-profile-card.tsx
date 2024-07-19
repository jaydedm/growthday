import { Typography, Card, CardContent, Box } from '@mui/material';
import profileCoverImage from '@/assets/images/profile-cover-empty-state.webp';
import Image from 'next/image';
import { UserProfileSelectionSetResponse } from '@/app/[lang]/(shell)/profile/api/user-profile/read/query-options';
import dayjs from 'dayjs';
import { UserProfileBio } from '@/app/[lang]/(shell)/profile/components/user-profile/user-profile-bio';
import { Trans } from '@lingui/macro';
import { UserProfileAvatar } from '@/app/[lang]/(shell)/profile/components/user-profile/user-profile-avatar';

export type UserProfileProps = {
  profile: UserProfileSelectionSetResponse;
  isOwner?: boolean;
};

export const USER_PROFILE_AVATAR_SIZE = 160;

/**
 * Component to render public user profile
 * @param profile - user profile information
 * @param isOwner - prop to indicate the card is rendered for the owner. Enables edit functionalities
 */
export function UserProfileCard({ profile, isOwner }: UserProfileProps) {
  return (
    <Card>
      <Box position={'relative'}>
        <Box position={'relative'} sx={{ aspectRatio: 4, userSelect: 'none' }}>
          <Image
            src={profileCoverImage}
            alt="Mountain landscape"
            // LCP
            priority
            fill
            style={{ filter: 'grayscale(1)', opacity: 0.3, objectFit: 'cover' }}
          />
        </Box>
        <Box
          display={'flex'}
          alignItems={'flex-end'}
          gap={1}
          position={'relative'}
          sx={{ marginTop: `-${USER_PROFILE_AVATAR_SIZE / 2}px` }}
          ml={2}
        >
          <UserProfileAvatar profile={profile} isOwner={isOwner} />
          <Box mb={2}>
            <Typography noWrap variant="h5" component="div">
              {profile.displayName}
            </Typography>
            <Typography noWrap variant="subtitle1" color="text.secondary">
              <Trans id={'user-profile.striving-since-text'}>
                Striving since {dayjs(profile.createdAt).tz().format('YYYY')}
              </Trans>
            </Typography>
          </Box>
        </Box>
      </Box>
      <CardContent>
        <UserProfileBio profile={profile} isOwner={isOwner} />
      </CardContent>
    </Card>
  );
}
