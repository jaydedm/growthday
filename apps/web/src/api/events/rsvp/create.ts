import { EntityItem } from '@/api/entities/types';
import { useGraphqlClient } from '@/libs/amplify/client';
import { authStore } from '@/stores/auth-store';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { getEventRsvpQueryKey } from './query-options';
import {
  CreateEventRSVPInput,
  EventRSVP,
  EventRSVPParentType
} from '@/__generated__/API';
import { v4 } from 'uuid';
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

// For meetups, social proof is fetched as a part of the model
// For entities, due to no relationships, the social proof is fetched separately
export type CreateRSVPInput = Pick<
  CreateEventRSVPInput,
  'parentId' | 'parentType'
>;

export function useCreateRsvp() {
  const graphqlClient = useGraphqlClient();
  const owner = authStore.useTracked.userId();
  const queryClient = useQueryClient();
  const updateSocialProof = useUpdateSocialProofInStore();

  return useMutation({
    async mutationFn({ parentId, parentType }: CreateRSVPInput) {
      if (!owner) {
        return null;
      }

      const response = await graphqlClient.models.EventRSVP.create({
        parentId,
        socialProofId: parentId,
        parentType,
        owner,
        userProfileId: owner
      });

      if (response.errors?.length) {
        throw response.errors;
      }

      return response.data as unknown as EventRSVP;
    },
    async onMutate({ parentId, parentType }) {
      if (!owner) {
        return;
      }

      const rsvpQueryKey = getEventRsvpQueryKey(parentId, owner);
      const socialProofQueryKey = getSocialProofQueryKey(parentId);
      const meetupQueryKey = getMeetupQueryKey(parentId);
      const isMeetup = parentType === EventRSVPParentType.MEETUP;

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

      queryClient.setQueryData<EventRSVP | undefined>(rsvpQueryKey, {
        parentId,
        socialProofId: parentId,
        owner,
        userProfileId: owner,
        id: v4()
      } as unknown as EventRSVP);

      if (isMeetup) {
        queryClient.setQueryData<MeetupSelectedSet | undefined>(
          meetupQueryKey,
          produce((old) => {
            if (!old) {
              return old;
            }

            if (!old.socialProof) {
              old.socialProof = { rsvpCount: 1 };
            } else {
              old.socialProof.rsvpCount = (old.socialProof.rsvpCount ?? 0) + 1;
            }
          })
        );
      } else {
        updateSocialProof(parentId, (old) => ({
          rsvpCount: (old?.rsvpCount ?? 0) + 1
        }));
      }

      return { previousRsvp, previousMeetup, previousSocialProof };
    },
    onError(_, { parentId, parentType }, context) {
      const rsvpQueryKey = getEventRsvpQueryKey(parentId, owner);
      const socialProofQueryKey = getSocialProofQueryKey(parentId);
      const meetupQueryKey = getMeetupQueryKey(parentId);
      const isMeetup = parentType === EventRSVPParentType.MEETUP;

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
        data
      );
    }
  });
}
