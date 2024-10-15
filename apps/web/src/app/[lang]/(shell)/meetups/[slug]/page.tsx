import { getEntity } from '@/api/entities/get-server';
import { getServerQueryClient } from '@/libs/react-query/server';
import { PageProps } from '@/types';
import { HydrationBoundary, dehydrate } from '@tanstack/react-query';
import { DetailsPage } from './components/details-page/details-page';
import { DrawerLayout } from '@/components/layouts/drawer-layout';
import { MeetupSidebar } from '@/app/[lang]/(shell)/meetups/[slug]/components/meetup-sidebar';
import { Trans } from '@lingui/macro';
import { getCurrentUserServer } from '@/actions/get-current-user-server';
import dayjs from 'dayjs';
import { streamCurrentUserProfile } from '../../profile/api/user-profile/read/server';
import { streamEventRsvp } from '@/api/events/rsvp/read-server';
import { getServerGraphqlClient } from '@/libs/amplify/server';
import { auth } from '@/auth';
import type { Metadata } from 'next';
import { generateEntityMetadata } from '@/utils/generate-entity-metadata';
import { notFound } from 'next/navigation';
import { getMeetup } from '../api/get/get-server';

export async function generateMetadata(
  props: PageProps<{ slug: string }>
): Promise<Metadata> {
  const slugId = props.params.slug;
  const meetup = await getEntity({ slugId });
  if (meetup) {
    return generateEntityMetadata(meetup);
  }
  return {};
}

export type MeetupDetailsPageProps = PageProps<{ slug: string }>;

export default async function MeetupDetails({
  params: { slug }
}: MeetupDetailsPageProps) {
  const graphqlClient = await getServerGraphqlClient();
  const session = await auth();

  // Set dayjs for server rendering of data & time
  const user = await getCurrentUserServer(session);
  dayjs.tz.setDefault(user?.zoneinfo);

  // Get meetup
  const meetup = await getMeetup(slug, graphqlClient);

  if (!meetup) {
    notFound();
  }

  await Promise.allSettled([
    // Get the current user profile - used to check for host
    streamCurrentUserProfile(graphqlClient, session),
    // Start fetching rsvp status
    streamEventRsvp(meetup.slugId, graphqlClient)
  ]);

  return (
    <HydrationBoundary state={dehydrate(getServerQueryClient())}>
      <DrawerLayout
        PageTitleProps={{ title: meetup.title }}
        PageBreadcrumbsProps={{
          breadcrumbs: [
            {
              href: '/meetups',
              label: (
                <Trans id={'meetups.create.breadcrumb.meetups'}>Meetups</Trans>
              )
            }
          ]
        }}
        drawerContent={<MeetupSidebar slug={slug} />}
      >
        <DetailsPage serverMeetup={meetup} />
      </DrawerLayout>
    </HydrationBoundary>
  );
}
