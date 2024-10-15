'use client';

import useStableCallback from '@/hooks/use-stable-callback';
import { snackbarStore } from '@/stores/snackbar-store';
import { useRouter } from 'next/navigation';
import { useLingui } from '@lingui/react';
import {
  CreateEditMeetupRoomFormValues,
  CreateEditMeetupForm
} from '../../../components/create-edit-meetup-form';
import { EntityItem } from '@/api/entities/types';
import { useUpdateMeetup } from '../../../api/update';
import { MeetupSelectedSet } from '../../../api/get/query-options';

export type UpdateMeetupFormProps = {
  meetup: MeetupSelectedSet;
};

export function UpdateMeetupForm({ meetup }: UpdateMeetupFormProps) {
  const lingui = useLingui();
  const router = useRouter();

  const { mutate: updateMeetup, isPending: isUpdating } = useUpdateMeetup();

  const handleSubmit = useStableCallback(
    async ({ title, agenda, duration }: CreateEditMeetupRoomFormValues) => {
      updateMeetup(
        {
          title,
          agenda,
          duration,
          slugId: meetup.slugId
        },
        {
          onSuccess: (data) => {
            if (data?.slugId) {
              router.push(`/meetups/${data.slugId}`);
            }
          },
          onError: (e) => {
            console.log('Error', e);
            snackbarStore.set.create(
              'error',
              lingui.i18n.t('error.something-went-wrong')
            );
          }
        }
      );
    }
  );

  return (
    <CreateEditMeetupForm
      onSubmit={handleSubmit}
      isSubmitting={isUpdating}
      meetup={meetup}
      isEdit
    />
  );
}
