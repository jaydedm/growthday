import { EntityType } from '@/API';
import { ListComments } from '../../graphql/queries/list-comments.generated';
import {
  GetEntity,
  GetEntityQueryVariables,
} from '../../graphql/queries/get-entity.generated';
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
import { authStore } from '@/stores/auth-store';

export default async function ReplayPage(props: PageProps<{ slug: string }>) {
  const replaySlugId = props.params.slug;

  const variables: GetEntityQueryVariables = {
    slugId: replaySlugId,
    filter: { entityType: { eq: EntityType.Replay } },
  };

  const replayData = await fetchGraphqlQuery(GetEntity, variables);

  const replay = replayData.entities?.items[0];

  if (!replay) {
    return notFound();
  }

  await prefetchGraphqlQuery(ListNotes, { entityId: replay.id });

  const userProfileOwner = authStore.get.user()?.userId!;
  await prefetchGraphqlQuery(ListComments, {
    entityId: replay.id,
    userProfileOwner,
  });

  return (
    <HydrationBoundary state={dehydrate(getServerQueryClient())}>
      <DrawerLayout open drawerContent={<MediaSidebar entity={replay} />}>
        <MediaView entity={replay} />
      </DrawerLayout>
    </HydrationBoundary>
  );
}
