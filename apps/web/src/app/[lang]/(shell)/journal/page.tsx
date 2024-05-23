import { getIsSignedInServer } from '@/actions/get-is-signed-in-server';
import { graphqlServerClient } from '@/utils/amplify-utils-server';
import {
  listJournalsQueryKey,
  listJournalsVariables,
} from './api/query-options';
import { JournalPrivacy } from './components/journal-privacy';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { getServerQueryClient } from '@/utils/react-query-server';
import { JournalHistory } from './components/journal-history';
import { CreateJournal } from './components/create-journal';
import { PageLayout } from '@/components/layouts/page-layout';
import Stack from '@mui/material/Stack';
import { Trans } from '@lingui/macro';
import Typography from '@mui/material/Typography';

export default async function JournalPage() {
  const isSignedIn = getIsSignedInServer();

  if (isSignedIn) {
    const queryKey = listJournalsQueryKey();
    const listOptions = listJournalsVariables();

    await getServerQueryClient().prefetchInfiniteQuery({
      initialPageParam: 0,
      queryKey,
      async queryFn({ pageParam = 0 }) {
        const { data: journals, errors } =
          await graphqlServerClient().queries.searchJournals(listOptions);

        if (errors?.length) {
          throw errors;
        }

        return {
          journals,
          pageParam: pageParam + listOptions.size,
        };
      },
    });
  }

  return (
    <HydrationBoundary state={dehydrate(getServerQueryClient())}>
      <PageLayout>
        <Stack spacing={3} direction="column">
          <Stack alignItems="center" justifyContent="space-between">
            <Typography data-testid="journal-title" variant="h5" component="h1">
              <Trans id="journal.title">Journal</Trans>
            </Typography>
            <JournalPrivacy />
          </Stack>
          <CreateJournal />
          <JournalHistory />
        </Stack>
      </PageLayout>
    </HydrationBoundary>
  );
}
