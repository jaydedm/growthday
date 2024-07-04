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
    </>
  );
}
