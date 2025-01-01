import { getCurrentUserServer } from '@/actions/get-current-user-server';
import { streamEventRsvp } from '@/api/events/rsvp/read-server';
import { MeetupSidebar } from '@/app/[lang]/(shell)/meetups/[slug]/components/meetup-sidebar';
import { DrawerLayout } from '@/components/layouts/drawer-layout';
import { getServerQueryClient } from '@/libs/react-query/server';
import { auth } from '@/auth';
import { getServerGraphqlClient } from '@/libs/amplify/server';
import { PageProps } from '@/types';
import dayjs from 'dayjs';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { streamCurrentUserProfile } from '../../profile/api/user-profile/read/server';
import { getMeetup, getMeetupPreview } from '../api/get/get-server';
import { DetailsPage } from './components/details-page/details-page';
import { PageLayout } from '@/components/layouts/page-layout';
import { Trans } from '@lingui/macro';
import { HydrationBoundary, dehydrate } from '@tanstack/react-query';

export async function generateMetadata(
  props: PageProps<{ slug: string }>
): Promise<Metadata> {
  const slugId = props.params.slug;
  const meetup = await getMeetupPreview(slugId);
  if (meetup) {
    const { title, agenda: description } = meetup;
    const image = meetup.thumbnail?.url;
    return {
      title,
      description,
      openGraph: {
        title,
        description,
        images: image
      },
      twitter: {
        title,
        description,
        images: image
      }
    };
  }
  return {};
}

export type MeetupDetailsPageProps = PageProps<{ slug: string }>;

export default async function MeetupDetails({
  params: { slug }
}: MeetupDetailsPageProps) {
  // Set dayjs for server rendering of data & time
  const user = await getCurrentUserServer();

  if (!user) {
    return null;
  }

  dayjs.tz.setDefault(user?.zoneinfo);

  // Get meetup
  const meetup = await getMeetup(slug);

  if (!meetup) {
    notFound();
  }

  await Promise.allSettled([
    // Get the current user profile - used to check for host
    streamCurrentUserProfile(),
    // Start fetching rsvp status
    streamEventRsvp(slug)
  ]);

  // Hydration on layout
  return (
    <HydrationBoundary state={dehydrate(getServerQueryClient())}>
      <PageLayout
        PageTitleProps={{ title: meetup.title }}
        SocialShareButtonProps={{
          title: meetup.title,
          description: meetup.agenda,
          // Typings for dependencies require non nullable key pair values
          query: meetup.hostReferralId
            ? { via: meetup.hostReferralId }
            : undefined
        }}
        PageBreadcrumbsProps={{
          breadcrumbs: [
            {
              href: '/community/meetups',
              label: (
                <Trans id={'meetups.create.breadcrumb.meetups'}>Meetups</Trans>
              )
            }
          ]
        }}
      >
        <DetailsPage serverMeetup={meetup} />
      </PageLayout>
    </HydrationBoundary>
  );
}
