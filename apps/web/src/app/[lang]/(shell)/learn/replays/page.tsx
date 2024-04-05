import { PageLayout } from '@/components/layouts/page-layout';
import { MediaGrid } from '../components/media-grid';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { ListMediaQuery } from '../graphql/list-media-query.generated';
import { graphqlServerClient } from '@/utils/amplify-utils-server';
import { Trans } from '@lingui/macro';

export default async function ReplaysPage() {
  const { data } = await graphqlServerClient().graphql({
    query: ListMediaQuery,
    variables: {
      includeCourses: false,
      includeReplays: true,
    },
  });

  const { replays } = data ?? {};

  // TODO: add infinite scroll

  return (
    <PageLayout>
      <Stack spacing={2} direction="column">
        <Typography variant="h5">
          <Trans id="learn.replayTitle">Replays</Trans>
        </Typography>
        <MediaGrid media={replays} />
      </Stack>
    </PageLayout>
  );
}
