import { getServerQueryClient } from '@/libs/react-query/server';
import { HydrationBoundary, dehydrate } from '@tanstack/react-query';
import { Suspense } from 'react';
import { MeetupSidebar } from './meetup-sidebar';
import { streamMeetup } from '../../api/get/get-server';
import { getCurrentUserServer } from '@/actions/get-current-user-server';

export type MeetupSidebarServerProps = {
  slug: string;
};

export async function MeetupSidebarServer({ slug }: MeetupSidebarServerProps) {
  const user = await getCurrentUserServer();

  if (!user) {
    return null;
  }
  
  await streamMeetup(slug);

  return (
    <HydrationBoundary state={dehydrate(getServerQueryClient())}>
      <Suspense fallback={null}>
        <MeetupSidebar slug={slug} />
      </Suspense>
    </HydrationBoundary>
  );
}
