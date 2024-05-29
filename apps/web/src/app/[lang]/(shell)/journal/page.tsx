import { getIsSignedInServer } from '@/actions/get-is-signed-in-server';
import { searchJournals } from './api/search-server';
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
    await searchJournals();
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
