import { ListMediaQuery } from './graphql/list-media-query.generated';
import { cookiesClient } from '@/utils/amplify-utils';
import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

export default async function LearnPage() {
  await cookiesClient.graphql({
    query: ListMediaQuery,
  });
  return (
    <Box p={3}>
      <Typography data-testid="learn-title" variant="h5" component="h1">
        <Trans id="learn.title">Learn</Trans>
      </Typography>
    </Box>
  );
}
