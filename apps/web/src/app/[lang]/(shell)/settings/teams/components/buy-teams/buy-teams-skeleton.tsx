import { Box, Skeleton } from '@mui/material';
import { AspectRatio } from '@/components/aspect-ratio';

export function BuyTeamsContentSkeleton() {
  return (
    <>
      <Skeleton variant="text" sx={{ fontSize: 20, mx: 'auto' }} />
      <Skeleton
        variant="text"
        width="70%"
        sx={{ fontSize: 20, mx: 'auto', mb: 1 }}
      />
      <Skeleton variant="text" sx={{ fontSize: 14, mx: 'auto' }} />
      <Skeleton variant="text" sx={{ fontSize: 14, mx: 'auto' }} />

      <AspectRatio ratio={[16, 9]} my={3}>
        <Skeleton variant="rectangular" width="100%" height="100%" />
      </AspectRatio>

      {[...Array(10)].map((_, index) => (
        <Skeleton
          key={index}
          variant="text"
          width={index % 2 ? '90%' : '100%'}
          sx={{ fontSize: 16, mb: index % 2 ? 1 : 0 }}
        />
      ))}
    </>
  );
}
