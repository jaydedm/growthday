import { PageLayout } from '@/components/layouts/page-layout';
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
  await updateDayjsServer(lang);

  const [meetupResponse, userProfileResponse] = await Promise.allSettled([
    getMeetup(slug),
    getCurrentUserProfile()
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
  const meetupTitle = meetup?.title;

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
              href: '/community/meetups',
              label: (
                <Trans id={'meetups.edit.breadcrumb.meetups'}>Meetups</Trans>
              )
            },
            {
              href: `/meetups/${meetup?.slugId}`,
              label: meetupTitle
            }
          ]
        }}
      >
        <UpdateMeetupForm meetup={meetup} />
      </PageLayout>
    </HydrationBoundary>
  );
}
