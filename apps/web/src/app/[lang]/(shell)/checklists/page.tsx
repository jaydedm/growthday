import type { Metadata } from 'next';
import { Suspense } from 'react';
import dayjs from 'dayjs';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { getI18nServer } from '@/i18n/server';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import {
  prefetchChecklist,
  prefetchDailyRecurringChecklistItems
} from '@/api/checklists/prefetch';
import { getServerQueryClient } from '@/libs/react-query/server';
import { getCurrentUserServer } from '@/actions/get-current-user-server';
import { getServerGraphqlClient } from '@/libs/amplify/server';
import { ChecklistCalendar } from './components/checklist-calendar';
import { ChecklistList } from './components/checklist-list';
import { ChecklistPageHeader } from './components/checklist-page-header';
import { isUserDev } from '@/utils/acl';
import { ChecklistDevTools } from './components/dev-tools';

// Note that environment variables cannot be destructured for client-side usage
// due to the way Next.js handles environment variable exposure. Client-side
// environment variables must be explicitly accessed through `process.env`
// with the appropriate `NEXT_PUBLIC_` prefix.
const APP_URL = process.env.NEXT_PUBLIC_APP_URL;

interface GenerateMetadataProps {
  params: {
    lang: string;
  };
}

export async function generateMetadata({
  params
}: GenerateMetadataProps): Promise<Metadata> {
  const i18n = await getI18nServer(params.lang);
  const title = i18n.t('checklists.meta.title');
  const description = i18n.t('checklists.meta.description');
  return {
    title,
    description,
    metadataBase: APP_URL ? new URL(APP_URL) : null,
    openGraph: {
      title,
      description,
      images: []
    },
    twitter: {
      title,
      description,
      images: []
    }
  };
}

export default async function ChecklistsPage() {
  const user = await getCurrentUserServer();
  const userIsDev = isUserDev(user);

  if (user?.id) {
    const graphqlClient = await getServerGraphqlClient();
    const today = dayjs.tz().format('YYYY-MM-DD');
    await prefetchChecklist(graphqlClient, user.id, today);
    await prefetchDailyRecurringChecklistItems(graphqlClient, user.id);
  }

  return (
    <HydrationBoundary state={dehydrate(getServerQueryClient())}>
      <ChecklistPageHeader />
      <ChecklistCalendar />

      <Paper sx={{ mt: 2, borderRadius: 1, padding: '20px' }}>
        <Box
          position="relative"
          width="100%"
          minHeight={user ? '180px' : '130px'}
        >
          <ChecklistList />
        </Box>
      </Paper>

      {userIsDev && <ChecklistDevTools />}
    </HydrationBoundary>
  );
}
