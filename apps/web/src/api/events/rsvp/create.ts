import { CreateEventRsvpInput, EventRsvpParentType } from '@/__generated__/API';
import {
  getSocialProofQueryKey,
  SocialProofQueryResponse
} from '@/api/social-proof/query-options';
import { useUpdateSocialProofInStore } from '@/api/social-proof/utils';
import {
  getMeetupQueryKey,
  MeetupSelectedSet
} from '@/app/[lang]/(shell)/meetups/api/get/query-options';
import { useGraphqlClient } from '@/libs/amplify/client';
import type { Schema } from '@/schema';
import { authStore } from '@/stores/auth-store';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { produce } from 'immer';
import { v4 } from 'uuid';
import { getEventRsvpQueryKey } from './query-options';

type EventRsvp = Schema['EventRsvp']['type'];

// For meetups, social proof is fetched as a part of the model
// For entities, due to no relationships, the social proof is fetched separately
export type CreateRSVPInput = Pick<
  CreateEventRsvpInput,
  'parentId' | 'parentType' | 'eventStartTime'
>;

export function useCreateRsvp() {
  const graphqlClient = useGraphqlClient();
  const owner = authStore.useTracked.userId();
  const queryClient = useQueryClient();
  const updateSocialProof = useUpdateSocialProofInStore();

  return useMutation({
    async mutationFn({
      parentId,
      parentType,
      eventStartTime
    }: CreateRSVPInput) {
      if (!owner) {
        return null;
      }

      const socialProofId =
        parentType === EventRsvpParentType.EVENT ? parentId : undefined;
      const meetupId =
        parentType === EventRsvpParentType.MEETUP ? parentId : undefined;

      const response = await graphqlClient.models.EventRsvp.create({
        parentId,
        socialProofId,
        parentType,
        owner,
        userProfileId: owner,
        eventStartTime,
        createdAt: dayjs.tz().toISOString(),
        meetupId
      });

      if (response.errors?.length) {
        throw response.errors;
      }

      return response.data as unknown as EventRsvp;
    },
    async onMutate({ parentId, parentType }) {
      if (!owner) {
        return;
      }

      const rsvpQueryKey = getEventRsvpQueryKey(parentId, owner);
      const socialProofQueryKey = getSocialProofQueryKey(parentId);
      const meetupQueryKey = getMeetupQueryKey(parentId);
      const isMeetup = parentType === EventRsvpParentType.MEETUP;

      await Promise.allSettled([
        queryClient.cancelQueries({ queryKey: rsvpQueryKey }),
        queryClient.cancelQueries({
          queryKey: isMeetup ? meetupQueryKey : socialProofQueryKey
        })
      ]);
      const previousRsvp = queryClient.getQueryData<EventRsvp | undefined>(
        rsvpQueryKey
      );
      const previousSocialProof = queryClient.getQueryData<
        SocialProofQueryResponse | undefined
      >(socialProofQueryKey);
      const previousMeetup = queryClient.getQueryData<
        MeetupSelectedSet | undefined
      >(meetupQueryKey);

      queryClient.setQueryData<EventRsvp | undefined>(rsvpQueryKey, {
        parentId,
        socialProofId: parentId,
        owner,
        userProfileId: owner,
        id: v4()
      } as unknown as EventRsvp);

      if (isMeetup) {
        queryClient.setQueryData<MeetupSelectedSet | undefined>(
          meetupQueryKey,
          produce((old) => {
            if (!old) {
              return old;
            }

            old.rsvpCount = (old.rsvpCount ?? 0) + 1;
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
      const isMeetup = parentType === EventRsvpParentType.MEETUP;

      if (context?.previousRsvp) {
        queryClient.setQueryData<EventRsvp | undefined>(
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
      queryClient.setQueryData<EventRsvp | undefined>(
        getEventRsvpQueryKey(parentId, owner),
        data
      );
    }
  });
}
