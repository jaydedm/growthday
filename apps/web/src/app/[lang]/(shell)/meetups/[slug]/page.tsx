import { getEntity } from '@/api/entities/get-server';
import { PageLayout } from '@/components/layouts/page-layout';
import { getServerQueryClient } from '@/libs/react-query/server';
import { PageProps } from '@/types';
import { HydrationBoundary, dehydrate } from '@tanstack/react-query';
import { DetailsPage } from './components/details-page/details-page';
import {
  getCurrentUserProfile,
  getUserProfileById
} from '../../profile/api/user-profile/read/server';

export type MeetupDetailsPageProps = PageProps<{ slug: string }>;

export default async function MeetupDetails({
  params: { slug, lang }
}: MeetupDetailsPageProps) {
  // Get meetup
  const meetup = await getEntity({ slugId: slug });
  // Get author's user profile and current user's profile
  await Promise.allSettled([
    getUserProfileById(meetup?.authorPublicProfileId),
    getCurrentUserProfile()
  ]);

  return (
    <HydrationBoundary state={dehydrate(getServerQueryClient())}>
      <PageLayout>
        <DetailsPage slug={slug} lang={lang} />
      </PageLayout>
    </HydrationBoundary>
  );
}
