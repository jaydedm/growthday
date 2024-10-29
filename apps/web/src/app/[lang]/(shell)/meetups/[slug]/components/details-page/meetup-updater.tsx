'use client';

import { useOnMeetupUpdate } from '@/app/[lang]/(shell)/meetups/api/update';

export type MeetupUpdaterProps = {
  slug?: string;
};

export function MeetupUpdater({ slug }: MeetupUpdaterProps) {
  useOnMeetupUpdate(slug);

  return null;
}
