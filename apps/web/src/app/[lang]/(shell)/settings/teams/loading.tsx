import { Container, Skeleton, Box } from '@mui/material';

export default function TeamsPageSkeleton() {
  return (
    <Box>
      <Skeleton variant="text" width="60%" height={40} sx={{ mb: 2 }} />
      <Skeleton variant="text" width="100%" height={20} sx={{ mb: 1 }} />
      <Skeleton variant="text" width="90%" height={20} sx={{ mb: 3 }} />

      <Box sx={{ mb: 3 }}>
        <Skeleton variant="rectangular" width="100%" height={150} />
      </Box>

      <Box sx={{ mb: 3 }}>
        <Skeleton variant="rectangular" width="100%" height={56} />
      </Box>

      <Box sx={{ mb: 3 }}>
        <Skeleton variant="rectangular" width="100%" height={200} />
      </Box>
    </Box>
  );
}
