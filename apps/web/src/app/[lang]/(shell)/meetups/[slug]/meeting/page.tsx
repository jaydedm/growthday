import { DrawerLayout } from '@/components/layouts/drawer-layout';
import { Meeting } from './components/meeting';
import { PageProps } from '@/types';
import { MeetupSidebar } from '../components/meetup-sidebar';

export type MeetupMeetingPageProps = PageProps<{ slug: string }>;

export default function MeetingPage({
  params: { slug }
}: MeetupMeetingPageProps) {
  return (
    <DrawerLayout
      sx={{ height: '100%', p: `0 !important` }}
      StackProps={{ height: '100%' }}
      drawerContent={<MeetupSidebar slug={slug} />}
    >
      <Meeting meetupSlug={slug} />
    </DrawerLayout>
  );
}
