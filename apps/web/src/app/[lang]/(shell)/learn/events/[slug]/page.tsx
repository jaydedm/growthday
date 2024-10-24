import { getEntity } from '@/api/entities/get-server';
import { DrawerLayout } from '@/components/layouts/drawer-layout';
import { getServerQueryClient } from '@/libs/react-query/server';
import { PageProps } from '@/types';
import { generateEntityMetadata } from '@/utils/generate-entity-metadata';
import { Trans } from '@lingui/macro';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { LiveEventSidebar } from '../../components/live-events/live-event-sidebar';
import { LiveEventView } from '../../components/live-events/live-event-view';

export async function generateMetadata(
  props: PageProps<{ slug: string }>
): Promise<Metadata> {
  const slugId = props.params.slug;
  const event = await getEntity({ id: slugId });
  if (event) {
    return generateEntityMetadata(event);
  }
  return {};
}

export default async function EventPage(props: PageProps<{ slug: string }>) {
  const slugId = props.params.slug;
  const event = await getEntity({ id: slugId });

  if (!event) {
    return notFound();
  }

  const { title, description } = generateEntityMetadata(event);

  return (
    <HydrationBoundary state={dehydrate(getServerQueryClient())}>
      <DrawerLayout
        PageBreadcrumbsProps={{
          breadcrumbs: [
            {
              label: <Trans id="learn.title">Learn</Trans>,
              href: '/learn'
            },
            {
              label: <Trans id="learn.events">Events</Trans>,
              href: `/learn/events`
            }
          ]
        }}
        SocialShareButtonProps={{ title, description }}
        drawerContent={<LiveEventSidebar entity={event} />}
      >
        <LiveEventView entity={event} />
      </DrawerLayout>
    </HydrationBoundary>
  );
}
