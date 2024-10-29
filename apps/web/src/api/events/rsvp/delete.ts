import { useGraphqlClient } from '@/libs/amplify/client';
import { authStore } from '@/stores/auth-store';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { getEventRsvpQueryKey } from './query-options';
import { DeleteEventRsvpInput } from '@/__generated__/API';
import { useUpdateSocialProofInStore } from '@/api/social-proof/utils';
import {
  getSocialProofQueryKey,
  SocialProofQueryResponse
} from '@/api/social-proof/query-options';
import {
  getMeetupQueryKey,
  MeetupSelectedSet
} from '@/app/[lang]/(shell)/meetups/api/get/query-options';
import { produce } from 'immer';
import type { Schema } from '@/schema';
import { useUpdateMeetupInStore } from '@/app/[lang]/(shell)/meetups/api/use-update-meetup-in-store';

type EventRSVP = Schema['EventRsvp']['type'];

export type DeleteRSVPInput = Pick<DeleteEventRsvpInput, 'parentId'> & {
  parentId: string;
  isMeetup?: boolean;
};

export function useDeleteRsvp() {
  const graphqlClient = useGraphqlClient();
  const owner = authStore.useTracked.userId();
  const queryClient = useQueryClient();
  const updateSocialProof = useUpdateSocialProofInStore();
  const updateMeetup = useUpdateMeetupInStore();

  return useMutation({
    async mutationFn({ parentId }: DeleteRSVPInput) {
      if (!owner) {
        return null;
      }

      const response = await graphqlClient.models.EventRsvp.delete({
        owner,
        parentId
      });

      if (response.errors?.length) {
        throw response.errors;
      }

      return response.data as unknown as EventRSVP;
    },
    async onMutate({ parentId, isMeetup }) {
      if (!owner) {
        return;
      }

      const rsvpQueryKey = getEventRsvpQueryKey(parentId, owner);
      const socialProofQueryKey = getSocialProofQueryKey(parentId);

      await Promise.allSettled([
        queryClient.cancelQueries({ queryKey: rsvpQueryKey }),
        !isMeetup &&
          queryClient.cancelQueries({
            queryKey: socialProofQueryKey
          })
      ]);
      const previousRsvp = queryClient.getQueryData<EventRSVP | undefined>(
        rsvpQueryKey
      );
      const previousSocialProof = queryClient.getQueryData<
        SocialProofQueryResponse | undefined
      >(socialProofQueryKey);

      let onMeetupUpdateError = null;
      queryClient.setQueryData<EventRSVP | null>(rsvpQueryKey, null);

      if (isMeetup) {
        const result = await updateMeetup(parentId, (old) => {
          old.rsvpCount = (old?.rsvpCount ?? 0) + 1;
        });
        onMeetupUpdateError = result.onError;
      } else {
        updateSocialProof(parentId, (old) => ({
          rsvpCount: Math.max((old?.rsvpCount ?? 0) - 1, 0)
        }));
      }

      return { previousRsvp, onMeetupUpdateError, previousSocialProof };
    },
    onError(_, { parentId, isMeetup }, context) {
      const rsvpQueryKey = getEventRsvpQueryKey(parentId, owner);
      const socialProofQueryKey = getSocialProofQueryKey(parentId);

      if (context?.previousRsvp) {
        queryClient.setQueryData<EventRSVP | undefined>(
          rsvpQueryKey,
          context.previousRsvp
        );
      }

      if (isMeetup) {
        context?.onMeetupUpdateError?.();
      } else if (context?.previousSocialProof) {
        queryClient.setQueryData<SocialProofQueryResponse | undefined>(
          socialProofQueryKey,
          context.previousSocialProof
        );
      }
    },

    onSuccess(data, { parentId }) {
      if (!data) {
        return;
      }
      queryClient.setQueryData<EventRSVP | undefined>(
        getEventRsvpQueryKey(parentId, owner),
        undefined
      );
    }
  });
}
