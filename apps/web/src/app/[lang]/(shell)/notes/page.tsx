import type { Metadata } from 'next';
import { getI18nServer } from '@/i18n/server';
import dynamic from 'next/dynamic';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { getServerQueryClient } from '@/utils/react-query-server';
import { PageLayout } from '@/components/layouts/page-layout';

const { APP_URL } = process.env;

interface GenerateMetadataProps {
  params: {
    lang: string;
  };
}

export async function generateMetadata({
  params
}: GenerateMetadataProps): Promise<Metadata> {
  const i18n = await getI18nServer(params.lang);
  const title = i18n.t({
    id: 'notes.meta.title',
    message: 'Notes | GrowthDay Personal Development'
  });
  const description = i18n.t({
    id: 'notes.meta.description',
    message: `Introducing GrowthDay, the world's first all-in-one personal development app for achieving your full potential! All your habit tracking, journaling, goal planning, courses, and life coaching in one place. Because self-improvement should be a way of life!`
  });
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

const NoteList = dynamic(() => import('./components/note-list'), {
  ssr: false
});

export default async function NotesPage() {
  return (
    <HydrationBoundary state={dehydrate(getServerQueryClient())}>
      <PageLayout>
        <NoteList />
      </PageLayout>
    </HydrationBoundary>
  );
}
