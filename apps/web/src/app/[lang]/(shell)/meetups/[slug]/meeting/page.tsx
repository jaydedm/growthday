import { Meeting } from './components/meeting';
import { PageProps } from '@/types';

export type MeetupMeetingPageProps = PageProps<{ slug: string }>;

export default function MeetingPage({
  params: { slug }
}: MeetupMeetingPageProps) {
  return <Meeting meetupSlug={slug} />;
}
