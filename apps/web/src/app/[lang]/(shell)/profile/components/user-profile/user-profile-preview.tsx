import { Avatar, Card, Box, Link } from '@mui/material';
import { useS3Images } from '@/hooks/use-s3-images';
import Typography from '@mui/material/Typography';
import { Trans } from '@lingui/macro';
import CardContent from '@mui/material/CardContent';
import { UserProfileCoverImage } from '@/app/[lang]/(shell)/profile/components/user-profile/user-profile-cover';
import { useGetCurrentUserProfile } from '@/app/[lang]/(shell)/profile/api/user-profile/read/client';
import Skeleton from '@mui/material/Skeleton';

const USER_PROFILE_PREVIEW_AVATAR_SIZE = 130;
const USER_PROFILE_PREVIEW_ASPECT_RATIO = 2.14;

/**
 * Skeleton to show while profile information is loading
 */
function UserProfilePreviewSkeleton() {
  return (
    <Card sx={{ m: 2 }}>
      <Box display={'flex'} flexDirection={'column'}>
        <Box
          position={'relative'}
          sx={{ aspectRatio: USER_PROFILE_PREVIEW_ASPECT_RATIO }}
        >
          <Skeleton variant="rectangular" width="100%" height="100%" />
        </Box>
        <CardContent
          sx={{ pt: 0, mt: `-${USER_PROFILE_PREVIEW_AVATAR_SIZE / 2}px` }}
        >
          <Box
            display={'flex'}
            flexDirection={'column'}
            alignSelf={'center'}
            alignItems={'center'}
            position={'relative'}
          >
            <Skeleton
              variant="circular"
              sx={{
                mt: 0,
                width: USER_PROFILE_PREVIEW_AVATAR_SIZE,
                height: USER_PROFILE_PREVIEW_AVATAR_SIZE,
                border: (theme) =>
                  `4px solid ${theme.palette.mode === 'dark' ? theme.palette.grey[500] : theme.palette.common.white}`
              }}
            />
            <Skeleton variant="text" width={200} height={32} sx={{ mt: 1.5 }} />
            <Skeleton variant="text" width={120} height={24} />
          </Box>
        </CardContent>
      </Box>
    </Card>
  );
}

/**
 * User profile preview which shows name, cover, profile picture and allows navigation to profile page
 */
export function UserProfilePreview() {
  const { data: profile, isLoading: profileLoading } =
    useGetCurrentUserProfile();
  const [{ data: profileImage }, { data: coverImage }] = useS3Images(
    profile?.profileImage?.s3Key,
    profile?.cover?.s3Key
  );

  const profileImageHref = profileImage?.url.href;
  const coverImageHref = coverImage?.url.href;

  if (profileLoading) {
    return <UserProfilePreviewSkeleton />;
  }

  return (
    <Card sx={{ m: 2 }}>
      <Box display={'flex'} flexDirection={'column'}>
        <Box
          position={'relative'}
          sx={{ aspectRatio: USER_PROFILE_PREVIEW_ASPECT_RATIO }}
        >
          {profile && (
            <UserProfileCoverImage
              coverHref={coverImageHref}
              profile={profile}
            />
          )}
        </Box>
        <CardContent
          sx={{ pt: 0, mt: `-${USER_PROFILE_PREVIEW_AVATAR_SIZE / 2}px` }}
        >
          <Box
            display={'flex'}
            flexDirection={'column'}
            alignSelf={'center'}
            alignItems={'center'}
            position={'relative'}
          >
            <Avatar
              alt={profile?.displayName ?? 'Profile picture'}
              src={profileImageHref}
              sx={{
                mt: 0,
                width: USER_PROFILE_PREVIEW_AVATAR_SIZE,
                height: USER_PROFILE_PREVIEW_AVATAR_SIZE,
                border: (theme) =>
                  `4px solid ${theme.palette.mode === 'dark' ? theme.palette.grey[500] : theme.palette.common.white}`
              }}
            />
            <Typography sx={{ mt: 1.5 }} variant={'h5'} component={'p'}>
              {profile?.displayName}
            </Typography>
            <Link href={'/profile'}>
              <Typography component={'span'} variant={'subtitle2'}>
                <Trans id={'user-profile.profile-preview.view-link'}>
                  View public profile
                </Trans>
              </Typography>
            </Link>
          </Box>
        </CardContent>
      </Box>
    </Card>
  );
}
