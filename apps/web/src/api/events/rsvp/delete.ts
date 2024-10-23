import { useGraphqlClient } from '@/libs/amplify/client';
import { authStore } from '@/stores/auth-store';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { getEventRsvpQueryKey } from './query-options';
import { DeleteEventRsvpInput, EventRsvp as EventRSVP } from '@/__generated__/API';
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

export type DeleteRSVPInput = Pick<DeleteEventRsvpInput, 'parentId'> & {
  parentId: string;
  isMeetup?: boolean;
};

export function useDeleteRsvp() {
  const graphqlClient = useGraphqlClient();
  const owner = authStore.useTracked.userId();
  const queryClient = useQueryClient();
  const updateSocialProof = useUpdateSocialProofInStore();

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
      const meetupQueryKey = getMeetupQueryKey(parentId);

      await Promise.allSettled([
        queryClient.cancelQueries({ queryKey: rsvpQueryKey }),
        queryClient.cancelQueries({
          queryKey: isMeetup ? meetupQueryKey : socialProofQueryKey
        })
      ]);
      const previousRsvp = queryClient.getQueryData<EventRSVP | undefined>(
        rsvpQueryKey
      );
      const previousSocialProof = queryClient.getQueryData<
        SocialProofQueryResponse | undefined
      >(socialProofQueryKey);
      const previousMeetup = queryClient.getQueryData<
        MeetupSelectedSet | undefined
      >(meetupQueryKey);

      queryClient.setQueryData<EventRSVP | null>(rsvpQueryKey, null);

      if (isMeetup) {
        queryClient.setQueryData<MeetupSelectedSet | undefined>(
          meetupQueryKey,
          produce((old) => {
            if (!old) {
              return old;
            }

            if (!old.socialProof) {
              old.socialProof = { rsvpCount: 0 };
            } else {
              old.socialProof.rsvpCount = Math.max(
                (old.socialProof.rsvpCount ?? 0) - 1,
                0
              );
            }
          })
        );
      } else {
        updateSocialProof(parentId, (old) => ({
          rsvpCount: Math.max((old?.rsvpCount ?? 0) - 1, 0)
        }));
      }

      return { previousRsvp, previousMeetup, previousSocialProof };
    },
    onError(_, { parentId, isMeetup }, context) {
      const rsvpQueryKey = getEventRsvpQueryKey(parentId, owner);
      const socialProofQueryKey = getSocialProofQueryKey(parentId);
      const meetupQueryKey = getMeetupQueryKey(parentId);

      if (context?.previousRsvp) {
        queryClient.setQueryData<EventRSVP | undefined>(
          rsvpQueryKey,
          context.previousRsvp
        );
      }

      if (isMeetup) {
        if (context?.previousMeetup) {
          queryClient.setQueryData<MeetupSelectedSet | undefined>(
            meetupQueryKey,
            context.previousMeetup
          );
        }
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
