import { SocialShareButton } from '@/components/social-share/social-share-button';
import { getI18nServer } from '@/i18n/server/i18n-server';
import { PageProps } from '@/types';
import { staticImages } from '@/utils/static-images';
import type { Metadata } from 'next';
import { listJournals } from './api/list-server';
import { JournalPrivacy } from './components/journal-privacy';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { getServerQueryClient } from '@/libs/react-query/server';
import { JournalHistory } from './components/journal-history';
import { CreateJournal } from './components/create-journal';
import { PageLayout } from '@/components/layouts/page-layout';
import Stack from '@mui/material/Stack';
import { Trans } from '@lingui/macro';
import Typography from '@mui/material/Typography';

// Note that environment variables cannot be destructured for client-side usage
// due to the way Next.js handles environment variable exposure. Client-side
// environment variables must be explicitly accessed through `process.env`
// with the appropriate `NEXT_PUBLIC_` prefix.
const APP_URL = process.env.NEXT_PUBLIC_APP_URL;

export async function generateMetadata({
  params
}: PageProps): Promise<Metadata> {
  const i18n = await getI18nServer(params.lang);
  const title = i18n.t('journal.share.title');
  const description = i18n.t('journal.share.description');
  return {
    title,
    description,
    metadataBase: APP_URL ? new URL(APP_URL) : null,
    openGraph: {
      title,
      description,
      images: [staticImages.socialShare.JOURNAL]
    },
    twitter: {
      title,
      description,
      images: [staticImages.socialShare.JOURNAL]
    }
  };
}

export default async function JournalPage({ params }: PageProps) {
  const i18n = await getI18nServer(params.lang);

  await listJournals();

  return (
    <HydrationBoundary state={dehydrate(getServerQueryClient())}>
      <PageLayout>
        <Stack spacing={3} direction="column">
          <Stack alignItems="center" justifyContent="space-between">
            <Typography data-testid="journal-title" variant="h5" component="h1">
              <Trans id="journal.title">Journal</Trans>
            </Typography>
            <Stack alignItems="center">
              <SocialShareButton
                title={i18n.t('journal.share.title')}
                description={i18n.t('journal.share.description')}
              />
              <JournalPrivacy />
            </Stack>
          </Stack>
          <CreateJournal compact />
          <JournalHistory />
        </Stack>
      </PageLayout>
    </HydrationBoundary>
  );
}
