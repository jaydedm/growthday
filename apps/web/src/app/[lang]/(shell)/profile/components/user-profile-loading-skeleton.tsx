import { Card, CardContent, Skeleton, Stack, Box } from '@mui/material';

/**
 * Loading skeleton for user profile card
 */
export function UserProfileLoadingSkeleton() {
  return (
    <Card>
      <Box sx={{ position: 'relative', aspectRatio: 4 }}>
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
      <Box sx={{ position: 'relative' }}>
        <Skeleton
          variant="circular"
          width={100}
          height={100}
          sx={{
            position: 'absolute',
            top: -50,
            left: 20,
            border: '4px solid white'
          }}
        />
      </Box>
      <CardContent>
        <Skeleton variant="text" width="40%" height={40} sx={{ mt: 5 }} />
        <Skeleton variant="text" width="30%" />
        <Skeleton variant="text" sx={{ mt: 2 }} />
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
      </CardContent>
    </Card>
  );
}
