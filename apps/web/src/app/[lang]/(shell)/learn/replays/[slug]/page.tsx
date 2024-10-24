import { getEntity } from '@/api/entities/get-server';
import { DrawerLayout } from '@/components/layouts/drawer-layout';
import { getServerQueryClient } from '@/libs/react-query/server';
import { PageProps } from '@/types';
import { generateEntityMetadata } from '@/utils/generate-entity-metadata';
import { Trans } from '@lingui/macro';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { EntitySidebar } from '../../components/entities/entity-sidebar';
import { EntityView } from '../../components/entities/entity-view';

export async function generateMetadata(
  props: PageProps<{ slug: string }>
): Promise<Metadata> {
  const slugId = props.params.slug;
  const replay = await getEntity({ id: slugId });
  if (replay) {
    return generateEntityMetadata(replay);
  }
  return {};
}

export default async function ReplayPage(props: PageProps<{ slug: string }>) {
  const slugId = props.params.slug;
  const replay = await getEntity({ id: slugId });

  if (!replay) {
    return notFound();
  }

  const { title, description } = generateEntityMetadata(replay);

  return (
    <HydrationBoundary state={dehydrate(getServerQueryClient())}>
      <DrawerLayout
        PageTitleProps={{ title: replay.title }}
        PageBreadcrumbsProps={{
          breadcrumbs: [
            {
              label: <Trans id="learn.title">Learn</Trans>,
              href: '/learn'
            },
            {
              label: <Trans id="learn.classesTitle">Latest Classes</Trans>,
              href: '/learn/replays'
            }
          ]
        }}
        SocialShareButtonProps={{ title, description }}
        drawerContent={<EntitySidebar entity={replay} />}
      >
        <EntityView entity={replay} />
      </DrawerLayout>
    </HydrationBoundary>
  );
}
