import {
  // SearchableJournalSortableFields,
  // SearchableSortDirection,
} from '@/__generated__/API';
import { JournalPrivacy } from './components/journal-privacy';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
// import {
//   ListJournals,
//   ListJournalsQueryVariables,
// } from './graphql/queries/list-journals.generated';
import {
  getServerQueryClient,
  prefetchGraphqlInfiniteQuery,
} from '@/utils/react-query-server';
import { JournalHistory } from './components/journal-history';
import { CreateJournal } from './components/create-journal';
import { PageLayout } from '@/components/layouts/page-layout';
import Stack from '@mui/material/Stack';
import { Trans } from '@lingui/macro';
import Typography from '@mui/material/Typography';

// const variables: ListJournalsQueryVariables = {
//   sort: [
//     {
//       field: SearchableJournalSortableFields.Date,
//       direction: SearchableSortDirection.Desc,
//     },
//     {
//       field: SearchableJournalSortableFields.CreatedAt,
//       direction: SearchableSortDirection.Desc,
//     },
//   ],
// };

export default async function JournalPage() {
  // await prefetchGraphqlInfiniteQuery('journals', ListJournals, variables);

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
