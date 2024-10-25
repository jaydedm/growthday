import type { Metadata } from 'next';
import { getI18nServer } from '@/i18n/server';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { getServerQueryClient } from '@/libs/react-query/server';
import { PageLayout } from '@/components/layouts/page-layout';
import { NoteList } from './components/note-list';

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

export default async function NotesPage() {
  return (
    <HydrationBoundary state={dehydrate(getServerQueryClient())}>
      <PageLayout>
        <NoteList />
      </PageLayout>
    </HydrationBoundary>
  );
}
