import Skeleton from '@mui/material/Skeleton';

/**
 * Component to display loading indicator for settings sign in and security section
 */
export function LoadingSkeleton() {
  return (
    <>
      {new Array(8).fill(null).map((_, i) => (
        <Skeleton height={60} key={i} />
      ))}
      <Skeleton height={40} sx={{ mt: 5 }} key={'login-title-skeleton-1'} />
      <Skeleton
        height={40}
        sx={{ mt: 2, mb: 5 }}
        key={'login-title-skeleton-3'}
      />
      {new Array(4).fill(null).map((_, i) => (
        <Skeleton height={60} key={8 + i} />
      ))}
    </>
  );
}
