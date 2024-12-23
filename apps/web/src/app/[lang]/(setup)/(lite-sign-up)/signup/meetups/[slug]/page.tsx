import { PageProps } from '@/types';
import { notFound } from 'next/navigation';
import { getMeetupPreview } from '@/app/[lang]/(shell)/meetups/api/get/get-server';
import { MeetupsSignUpForm } from './components/meetups-sign-up-form';

export type MeetupsEventsSignUpPageParams = {
  slug: string;
};

export default async function LiveEventsSignUpPage({
  params: { slug }
}: PageProps<MeetupsEventsSignUpPageParams>) {
  const meetup = await getMeetupPreview(slug);

  if (!meetup) {
    notFound();
  }

  return <MeetupsSignUpForm meetup={meetup} />;
}
