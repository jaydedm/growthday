import {
  GetEntityFilterInput,
  getEntityQueryKey,
  getEntityVariables,
} from '@/api/entities/query-options';
import { EntityItem } from '@/api/entities/types';
import { DrawerLayout } from '@/components/layouts/drawer-layout';
import { PageProps } from '@/types';
import { getServerGraphqlClient } from '@/utils/amplify-utils-server';
import { generateEntityMetadata } from '@/utils/generate-entity-metadata';
import { getServerQueryClient } from '@/utils/react-query-server';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { MediaSidebar } from '../../components/media-sidebar';
import { MediaView } from '../../components/media-view';
import { Entity } from '@/__generated__/API';

async function getReplay(replaySlugId: string) {
  const variables: GetEntityFilterInput = {
    slugId: replaySlugId,
  };
  return await getServerQueryClient().fetchQuery({
    queryKey: getEntityQueryKey(variables),
    async queryFn() {
      const { data: entity, errors } =
        await getServerGraphqlClient().models.Entity.get(
          getEntityVariables(variables)
        );
      if (errors?.length) {
        throw errors;
      }
      return entity as EntityItem;
    },
  });
}

export async function generateMetadata(
  props: PageProps<{ slug: string }>
): Promise<Metadata> {
  const replaySlugId = props.params.slug;
  const replay = await getReplay(replaySlugId);
  if (replay) {
    return generateEntityMetadata(replay);
  }
  return {};
}

export default async function ReplayPage(props: PageProps<{ slug: string }>) {
  const replaySlugId = props.params.slug;

  const replay = await getReplay(replaySlugId);

  if (!replay) {
    return notFound();
  }

  return (
    <HydrationBoundary state={dehydrate(getServerQueryClient())}>
      <DrawerLayout open drawerContent={<MediaSidebar entity={replay} />}>
        <MediaView entity={replay} />
      </DrawerLayout>
    </HydrationBoundary>
  );
}
