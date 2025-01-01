'use client';

import { UpdateMeetupMutationVariables } from '@/__generated__/API';
import useStableCallback from '@/hooks/use-stable-callback';
import { snackbarStore } from '@/stores/snackbar-store';
import dayjs from 'dayjs';
import {
  CreateEditMeetupForm,
  CreateEditMeetupRoomFormValues
} from '../../components/create-edit-meetup-form';
import { useCreateAndUploadCdnImage } from '@/api/cdn/create';
import { useCreateMeetup } from '../../api/create';
import { useLingui } from '@lingui/react';
import { useRouter } from '@/hooks/use-router';
import { useUpsellOffering } from '@/entitlements/hooks/use-upsell-offering';
import { Entitlement } from '@/entitlements/enums';
import { useGetReferralProfile } from '../../../settings/referral/api/get';

export function CreateMeetupForm() {
  const lingui = useLingui();
  const router = useRouter();

  const { mutate: createMeetup, isPending: isCreating } = useCreateMeetup();
  const { mutateAsync: uploadCdnImage, isPending: isUploading } =
    useCreateAndUploadCdnImage();

  const { isEntitled, showUpsell } = useUpsellOffering({
    requiredEntitlements: [
      Entitlement.MASTERY,
      Entitlement.PRO,
      Entitlement.STARTER
    ]
  });

  const { data: hostReferralProfile } = useGetReferralProfile();

  const handleSubmit = useStableCallback(
    async ({
      title,
      startTime,
      agenda,
      visibility,
      duration,
      thumbnail
    }: CreateEditMeetupRoomFormValues) => {
      if (isEntitled) {
        let thumbnailInput:
          | UpdateMeetupMutationVariables['input']['thumbnail']
          | null = null;
        if (thumbnail) {
          const partitionId = `meetups-${dayjs.tz().format('YYYY-MM')}`;
          try {
            const response = await uploadCdnImage({
              partitionId,
              filename: thumbnail.file.name,
              file: thumbnail.file
            });
            thumbnailInput = {
              height: thumbnail.height,
              width: thumbnail.width,
              url: response?.cdnUrl || ''
            };
          } catch (e) {
            console.error(e);
            snackbarStore.set.create(
              'error',
              lingui.i18n.t({
                id: 'meetups.create.thumbnail.cdn-create-error',
                message: 'Could not upload image. Please try again'
              })
            );
            return;
          }
        }

        createMeetup(
          {
            title,
            agenda,
            startTime: startTime.toISOString(),
            duration,
            visibility,
            thumbnail: thumbnailInput,
            endTime: startTime.add(duration, 'minutes').toISOString(),
            hostReferralId: hostReferralProfile?.referralCode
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
      } else {
        showUpsell();
      }
    }
  );

  return (
    <CreateEditMeetupForm
      onSubmit={handleSubmit}
      isSubmitting={isCreating}
      isUploadingThumbnail={isUploading}
    />
  );
}
