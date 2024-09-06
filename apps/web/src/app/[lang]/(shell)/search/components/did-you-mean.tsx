import { Link, Skeleton, Stack, Typography } from '@mui/material';

export interface DidYouMeanProps {
  query: string | string[] | undefined;
  suggest?: string | null;
  isLoading: boolean;
}

export const DidYouMean = ({ query, suggest, isLoading }: DidYouMeanProps) => {
  if (isLoading) {
    return (
      <Stack spacing={0} direction="column">
        <Skeleton variant="text" width="60%" />
        <Skeleton variant="text" width="40%" />
      </Stack>
    );
  }
  if (!suggest || suggest === query) return null;

  return (
    <Stack spacing={0} direction="column">
      <Typography>
        Showing results for{' '}
        <Typography
          variant="inherit"
          component="span"
          color="primary"
          fontWeight="medium"
        >
          {suggest}
        </Typography>
      </Typography>
      <Typography variant="body2">
        You originally searched{' '}
        <Link
          href={`/search?query=${query}&suggest=false`}
          variant="inherit"
          color="primary"
          fontStyle="italic"
          fontWeight="bold"
        >
          {query}
        </Link>
      </Typography>
    </Stack>
  );
};
