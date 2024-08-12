import { getEntity } from '@/api/entities/get-server';
import { DrawerLayout } from '@/components/layouts/drawer-layout';
import { PageProps } from '@/types';
import { generateEntityMetadata } from '@/utils/generate-entity-metadata';
import { getServerQueryClient } from '@/utils/react-query-server';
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
  const event = await getEntity({ slugId });
  if (event) {
    return generateEntityMetadata(event);
  }
  return {};
}

export default async function EventPage(props: PageProps<{ slug: string }>) {
  const slugId = props.params.slug;
  const event = await getEntity({ slugId });

  if (!event) {
    return notFound();
  }

  const { title, description } = generateEntityMetadata(event);

  return (
    <HydrationBoundary state={dehydrate(getServerQueryClient())}>
      <DrawerLayout
        PageTitleProps={{
          title: <Trans id="learn.eventsTitle">Upcoming Event</Trans>
        }}
        PageBreadcrumbsProps={{
          breadcrumbs: [
            {
              label: <Trans id="learn.title">Learn</Trans>,
              href: '/learn'
            },
            {
              label: <Trans id="learn.eventsTitle">Upcoming Event</Trans>,
              href: '/learn/events'
            }
          ]
        }}
        SocialShareButtonProps={{ title, description }}
        drawerContent={<EntitySidebar entity={event} />}
      >
        <EntityView entity={event} />
      </DrawerLayout>
    </HydrationBoundary>
  );
}
