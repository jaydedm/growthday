import { auth } from '@/auth';
import { PageLayout } from '@/components/layouts/page-layout';
import { getServerGraphqlClient } from '@/libs/amplify/server';
import { updateDayjsServer } from '@/libs/dayjs/update-dayjs-server';
import { getServerQueryClient } from '@/libs/react-query/server';
import { PageProps } from '@/types';
import { Trans } from '@lingui/macro';
import { HydrationBoundary, dehydrate } from '@tanstack/react-query';
import dayjs from 'dayjs';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getCurrentUserProfile } from '../../../profile/api/user-profile/read/server';
import { getMeetup } from '../../api/get/get-server';
import { UpdateMeetupForm } from './components/update-meetup-form';

export async function generateMetadata(
  props: PageProps<{ slug: string }>
): Promise<Metadata> {
  const slugId = props.params.slug;
  const meetup = await getMeetup(slugId);
  if (meetup) {
    // TODO: Generate Meetup MetaData
    //return generateEntityMetadata(meetup);
  }
  return {};
}

export type EditMeetupPageProps = PageProps<{ slug: string }>;

export default async function EditMeetupPage({
  params: { slug, lang }
}: EditMeetupPageProps) {
  const session = await auth();
  await updateDayjsServer(lang, session);

  const graphqlClient = await getServerGraphqlClient();

  const [meetupResponse, userProfileResponse] = await Promise.allSettled([
    getMeetup(slug, graphqlClient),
    getCurrentUserProfile(graphqlClient, session)
  ]);

  if (
    meetupResponse.status !== 'fulfilled' ||
    userProfileResponse.status !== 'fulfilled' ||
    !meetupResponse.value?.author.publicProfileId ||
    meetupResponse.value?.author.publicProfileId !==
      userProfileResponse.value?.publicProfileId
  ) {
    notFound();
  }

  const meetup = meetupResponse.value;

  return (
    <HydrationBoundary state={dehydrate(getServerQueryClient())}>
      <PageLayout
        PageTitleProps={{
          title: <Trans id={'meetups.edit.title'}>Edit Meetup</Trans>,
          subtitle: dayjs
            .utc(meetup.startTime)
            .tz()
            .format('dddd, MMM D, YYYY, h:mm A')
        }}
        PageBreadcrumbsProps={{
          breadcrumbs: [
            {
              href: '/meetups',
              label: (
                <Trans id={'meetups.edit.breadcrumb.meetups'}>Meetups</Trans>
              )
            }
          ]
        }}
      >
        <UpdateMeetupForm meetup={meetup} />
      </PageLayout>
    </HydrationBoundary>
  );
}
