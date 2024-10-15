'use client';
import { Card, CardContent, Skeleton, Stack, Box } from '@mui/material';
import { USER_PROFILE_AVATAR_SIZE } from '@/app/[lang]/(shell)/profile/components/user-profile/user-profile-avatar';
import { USER_PROFILE_COVER_ASPECT_RATIO } from '@/app/[lang]/(shell)/profile/components/user-profile/user-profile-cover';

/**
 * Loading skeleton for user profile card
 */
export function UserProfileLoadingSkeleton() {
  return (
    <Card>
      <Box
        sx={{
          position: 'relative',
          aspectRatio: USER_PROFILE_COVER_ASPECT_RATIO
        }}
      >
        <Skeleton
          variant="rectangular"
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            height: '100%'
          }}
        />
      </Box>
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        spacing={0}
        sx={{
          position: 'relative',
          marginTop: `-${USER_PROFILE_AVATAR_SIZE / 2}px`,
          flexDirection: { xs: 'column', md: 'row' },
          alignItems: { xs: 'flex-start', md: 'flex-end' },
          marginLeft: {
            xs: `calc(50% - ${USER_PROFILE_AVATAR_SIZE / 2}px)`,
            md: 2
          }
        }}
      >
        <Skeleton
          sx={{
            border: (theme) =>
              `4px solid ${theme.palette.mode === 'dark' ? theme.palette.grey[500] : theme.palette.common.white}`
          }}
          variant="circular"
          width={USER_PROFILE_AVATAR_SIZE}
          height={USER_PROFILE_AVATAR_SIZE}
        />
        <Box
          width={180}
          mb={2}
          sx={{
            ml: {
              xs: 0,
              md: 1
            }
          }}
        >
          <Skeleton variant="text" height={40} />
          <Skeleton variant="text" />
        </Box>
      </Stack>

      <CardContent>
        <Box>
          <Skeleton variant="text" />
          <Skeleton variant="text" />
          <Skeleton variant="text" />
          <Skeleton variant="text" width="80%" />

          <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
            {[...Array(4)].map((_, index) => (
              <Skeleton
                key={index}
                variant="rectangular"
                width={180}
                height={36}
              />
            ))}
          </Stack>
        </Box>
      </CardContent>
    </Card>
  );
}
