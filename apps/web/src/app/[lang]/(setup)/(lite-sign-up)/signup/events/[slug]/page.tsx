import { PageProps } from '@/types';
import { EventsSignUpForm } from './components/events-sign-up-form';
import { getEntity } from '@/api/entities/get-server';
import { notFound } from 'next/navigation';
import { EntityType } from '@/__generated__/API';

export type EventsSignUpPageParams = {
  slug: string;
};

export default async function EventsSignUpPage({
  params: { slug }
}: PageProps<EventsSignUpPageParams>) {
  const event = await getEntity({ id: slug });

  if (!event || event.entityType !== EntityType.EVENT) {
    notFound();
  }

  return <EventsSignUpForm event={event} />;
}
