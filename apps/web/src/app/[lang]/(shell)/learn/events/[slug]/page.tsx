import { getEntity } from '@/api/entities/get-server';
import { DrawerLayout } from '@/components/layouts/drawer-layout';
import { PageProps } from '@/types';
import { generateEntityMetadata } from '@/utils/generate-entity-metadata';
import { getServerQueryClient } from '@/libs/react-query/server';
import { Trans } from '@lingui/macro';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { EntityView } from '../../components/entities/entity-view';
import { LiveEventSidebar } from '../../components/entities/live-event-sidebar';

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
        drawerContent={<LiveEventSidebar entity={event} />}
      >
        <EntityView entity={event} />
      </DrawerLayout>
    </HydrationBoundary>
  );
}
