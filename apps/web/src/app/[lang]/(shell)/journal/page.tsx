import { getIsSignedInServer } from '@/actions/get-is-signed-in-server';
import { JournalItem } from './api/types';
import { getServerGraphqlClient } from '@/utils/amplify-utils-server';
import compact from 'lodash-es/compact';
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
  const queryClient = getServerQueryClient();

  if (isSignedIn) {
    const listOptions = listJournalsVariables();

    await queryClient.prefetchInfiniteQuery({
      initialPageParam: 0,
      queryKey: listJournalsQueryKey(),
      async queryFn({ pageParam = 0 }) {
        const { data: journals, errors } =
          await getServerGraphqlClient().queries.searchJournals(listOptions);

        if (errors?.length) {
          throw errors;
        }

        return {
          journals: compact(journals) as JournalItem[],
          pageParam: pageParam + listOptions.size,
        };
      },
    });
  }

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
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
