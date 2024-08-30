import { Link, Skeleton, Stack, Typography } from '@mui/material';

export interface DidYouMeanProps {
  query: string | string[] | undefined;
  data:
    | {
        suggest?: string | null;
      }
    | undefined;
  isLoading: boolean;
}

export const DidYouMean = ({ query, data, isLoading }: DidYouMeanProps) => {
  const suggestion = data?.suggest;
  if (isLoading) {
    return (
      <Stack spacing={0} direction="column">
        <Skeleton variant="text" width="60%" />
        <Skeleton variant="text" width="40%" />
      </Stack>
    );
  }
  if (!suggestion || suggestion === query) return null;

  return (
    <Stack spacing={0} direction="column">
      <Typography>
        Showing results for{' '}
        <Link
          href={`/search?query=${suggestion}`}
          variant="inherit"
          color="primary"
          fontStyle="italic"
          fontWeight="bold"
        >
          {suggestion}
        </Link>
      </Typography>
      <Typography variant="body2">
        You originally searched{' '}
        <Typography
          variant="inherit"
          component="span"
          color="primary"
          fontWeight="medium"
        >
          {query}
        </Typography>
      </Typography>
    </Stack>
  );
};
