import { LayoutProps } from '@/types';
import { DrawerLayout } from '@/components/layouts/drawer-layout';
import { MeetupSidebarServer } from './components/meetup-sidebar-server';

export type MeetupLayoutParams = {
  slug: string;
};

export default async function MeetupsLayout({
  params: { slug },
  children
}: LayoutProps<MeetupLayoutParams>) {
  return (
    <DrawerLayout
      // Override container for meeting page
      disablePageLayout
      drawerContent={<MeetupSidebarServer slug={slug} />}
    >
      {children}
    </DrawerLayout>
  );
}
