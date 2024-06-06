import dynamic from 'next/dynamic';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { getServerQueryClient } from '@/utils/react-query-server';

const NoteList = dynamic(() => import('./components/note-list'), {
  ssr: false,
});

export default async function NotesPage() {
  return (
    <HydrationBoundary state={dehydrate(getServerQueryClient())}>
      <NoteList />
    </HydrationBoundary>
  );
}
