import { useGetCurrentUserProfile } from '@/app/[lang]/(shell)/profile/api/user-profile/read/client';
import { UserProfileCoverImage } from '@/app/[lang]/(shell)/profile/components/user-profile-cover';
import { Avatar, Box, Card } from '@mui/material';
import CardContent from '@mui/material/CardContent';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';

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

  const profileImageHref = profile?.profileImage?.url;
  const coverImageHref = profile?.cover?.url;

  if (profileLoading) {
    return <UserProfilePreviewSkeleton />;
  }

  return (
    <Card sx={{ m: 2 }} elevation={2}>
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
              src={profileImageHref ?? undefined}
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
          </Box>
        </CardContent>
      </Box>
    </Card>
  );
}
