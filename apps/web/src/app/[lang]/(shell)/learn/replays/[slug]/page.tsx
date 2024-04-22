import {
  GetMedia,
  GetMediaQueryVariables,
} from '../../graphql/queries/get-media.generated';
import {
  fetchGraphqlQuery,
  getServerQueryClient,
  prefetchGraphqlQuery,
} from '@/utils/react-query-server';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { DrawerLayout } from '@/components/layouts/drawer-layout';
import { PageProps } from '@/types';
import { notFound } from 'next/navigation';
import { MediaSidebar } from '../../components/media-sidebar';
import { MediaView } from '../../components/media-view';
import { ListNotes } from '../../graphql/queries/list-notes.generated';

export default async function ReplayPage(props: PageProps<{ slug: string }>) {
  const replaySlugId = props.params.slug;

  const variables: GetMediaQueryVariables = {
    slugId: replaySlugId,
    withRelationships: false,
    entityType: 'REPLAY',
  };

  const replayData = await fetchGraphqlQuery(GetMedia, variables);

  const replay = replayData.searchEntities?.items[0];

  if (!replay) {
    return notFound();
  }

  await prefetchGraphqlQuery(ListNotes, { entityId: replay.id });

  return (
    <HydrationBoundary state={dehydrate(getServerQueryClient())}>
      <DrawerLayout open drawerContent={<MediaSidebar media={replay} />}>
        <MediaView media={replay} />
      </DrawerLayout>
    </HydrationBoundary>
  );
}
