import { getEntity } from '@/api/entities/get-server';
import { DrawerLayout } from '@/components/layouts/drawer-layout';
import { PageProps } from '@/types';
import { generateEntityMetadata } from '@/utils/generate-entity-metadata';
import { getServerQueryClient } from '@/utils/react-query-server';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { EntitySidebar } from '../../components/layouts/entity-sidebar';
import { EntityView } from '../../components/layouts/entity-view';

export async function generateMetadata(
  props: PageProps<{ slug: string }>
): Promise<Metadata> {
  const slugId = props.params.slug;
  const replay = await getEntity({ slugId });
  if (replay) {
    return generateEntityMetadata(replay);
  }
  return {};
}

export default async function ReplayPage(props: PageProps<{ slug: string }>) {
  const slugId = props.params.slug;
  const replay = await getEntity({ slugId });

  if (!replay) {
    return notFound();
  }

  return (
    <HydrationBoundary state={dehydrate(getServerQueryClient())}>
      <DrawerLayout drawerContent={<EntitySidebar entity={replay} />}>
        <EntityView entity={replay} />
      </DrawerLayout>
    </HydrationBoundary>
  );
}
