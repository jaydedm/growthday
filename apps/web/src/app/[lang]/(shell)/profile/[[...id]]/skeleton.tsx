'use client';

import { AspectRatio } from '@/components/aspect-ratio';
import { Card, CardContent, Skeleton, Stack, Box } from '@mui/material';
import {
  USER_PROFILE_AVATAR_SIZE,
  USER_PROFILE_COVER_ASPECT_RATIO
} from '../constants';

/**
 * Loading skeleton for user profile card
 */
export function UserProfileLoadingSkeleton() {
  return (
    <Card>
      <AspectRatio ratio={USER_PROFILE_COVER_ASPECT_RATIO}>
        <Skeleton
          variant="rectangular"
          animation="wave"
          height="100%"
          width="100%"
        />
      </AspectRatio>
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        alignItems={{ xs: 'center', md: 'flex-end' }}
        spacing={0}
        sx={{
          position: 'relative',
          marginTop: `-${USER_PROFILE_AVATAR_SIZE / 2}px`,
          marginLeft: { md: 2 }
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
          mb={1}
          ml={{
            xs: 0,
            md: 1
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
