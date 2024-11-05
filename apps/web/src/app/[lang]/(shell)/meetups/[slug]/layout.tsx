import { LayoutProps } from '@/types';
import { DrawerLayout } from '@/components/layouts/drawer-layout';
import { MeetupSidebar } from './components/meetup-sidebar';
import { Suspense } from 'react';
import { streamMeetup } from '../api/get/get-server';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { getServerQueryClient } from '@/libs/react-query/server';

export type MeetupLayoutParams = {
  slug: string;
};

export default async function MeetupsLayout({
  params: { slug },
  children
}: LayoutProps<MeetupLayoutParams>) {
  await streamMeetup(slug);
  return (
    <DrawerLayout
      // Override container for meeting page
      disablePageLayout
      drawerContent={
        <HydrationBoundary state={dehydrate(getServerQueryClient())}>
          <Suspense fallback={null}>
            <MeetupSidebar slug={slug} />
          </Suspense>
        </HydrationBoundary>
      }
    >
      {children}
    </DrawerLayout>
  );
}
