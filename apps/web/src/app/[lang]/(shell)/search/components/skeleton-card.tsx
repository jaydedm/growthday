import { Card, CardContent, Skeleton, Stack, Typography } from '@mui/material';

export function SkeletonCard() {
  return (
    <Card elevation={0}>
      <Stack spacing={0} direction="row">
        <Skeleton
          variant="rectangular"
          width={296}
          height={165}
          sx={{ borderRadius: 1 }}
        />

        <Stack flex={1} spacing={0} direction="column">
          <CardContent
            sx={{ minHeight: 120, display: 'flex', flexDirection: 'column' }}
          >
            <Typography variant="h6" sx={{ marginBottom: 1 }}>
              <Skeleton width="50%" />
            </Typography>
            <Typography variant="body2" sx={{ marginBottom: 1 }}>
              <Skeleton variant="text" width="100%" />
              <Skeleton variant="text" width="100%" />
              <Skeleton variant="text" width="100%" />
            </Typography>
          </CardContent>
        </Stack>
      </Stack>
    </Card>
  );
}
