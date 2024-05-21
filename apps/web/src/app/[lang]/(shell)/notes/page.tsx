import dynamic from 'next/dynamic';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
// import {
//   SearchableNoteSortableFields,
//   SearchableSortDirection,
// } from '@/__generated__/API';
import {
  getServerQueryClient,
  prefetchGraphqlInfiniteQuery,
} from '@/utils/react-query-server';
// import {
//   ListAllNotes,
//   ListAllNotesQueryVariables,
// } from './graphql/list-all-notes.generated';

const NoteList = dynamic(() => import('./components/note-list'), {
  ssr: false,
});

export default async function NotesPage() {
  let variables: any /* ListAllNotesQueryVariables */ = {
    limit: 20,
    filter: {
      _deleted: {
        ne: true,
      },
    },
    // sort: {
    //   field: SearchableNoteSortableFields.CreatedAt,
    //   direction: SearchableSortDirection.Desc,
    // },
  };
  // await prefetchGraphqlInfiniteQuery('notes', ListAllNotes, variables);
  return (
    <HydrationBoundary state={dehydrate(getServerQueryClient())}>
      <NoteList />
    </HydrationBoundary>
  );
}
