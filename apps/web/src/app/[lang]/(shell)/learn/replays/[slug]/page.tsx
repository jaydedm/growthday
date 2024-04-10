import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';
import { getIsSignedInServer } from '@/actions/get-is-signed-in-server';
import { DrawerLayout } from '@/components/layouts/drawer-layout';
import { PageProps } from '@/types';
import { graphqlServerClient } from '@/utils/amplify-utils-server';
import { notFound } from 'next/navigation';
import { MediaSidebar } from '../../components/media-sidebar';
import { MediaView } from '../../components/media-view';
import { GetReplayQuery } from '../../graphql/get-replay-query.generated';
import { ListNotes } from '../../graphql/list-notes.generated';
import { getQueryClient } from '@/utils/get-query-client';

export default async function ReplayPage(props: PageProps<{ slug: string }>) {
  const replaySlugId = props.params.slug;
  const queryClient = getQueryClient();

  const { data: replayData } = await graphqlServerClient().graphql({
    query: GetReplayQuery,
    variables: {
      slugId: replaySlugId,
      isSignedIn: getIsSignedInServer(),
    },
  });

  const replay = replayData.searchMedia?.items[0];

  if (!replay) {
    return notFound();
  }

  await queryClient.prefetchQuery({
    queryKey: ['notes'],
    queryFn: async () => {
      const response = await graphqlServerClient().graphql({
        query: ListNotes,
        variables: { mediaId: replay.id }
      });
      const notes = response?.data.listNotes?.items;
      if (!notes) return [];
      return notes;
    },
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <DrawerLayout open drawerContent={<MediaSidebar media={replay} />}>
        <MediaView media={replay} />
      </DrawerLayout>
    </HydrationBoundary>
  );
}
