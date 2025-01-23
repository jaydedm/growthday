import { CreateEventRsvpInput, EventRsvpParentType } from '@/__generated__/API';
import {
  getSocialProofQueryKey,
  SocialProofQueryResponse
} from '@/api/social-proof/query-options';
import { useUpdateSocialProofInStore } from '@/api/social-proof/utils';
import { useGraphqlClient } from '@/libs/amplify/client';
import type { Schema } from '@/schema';
import { useAuthStore } from '@/stores/auth-store-provider';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { v4 } from 'uuid';
import { getEventRsvpQueryKey } from './query-options';
import { useUpdateMeetupInStore } from '@/app/[lang]/(shell)/meetups/api/use-update-meetup-in-store';
import { throwGraphqlError } from '@/utils/throw-graphql-error';

type EventRsvp = Schema['EventRsvp']['type'];

// For meetups, social proof is fetched as a part of the model
// For entities, due to no relationships, the social proof is fetched separately
export type CreateRSVPInput = Pick<
  CreateEventRsvpInput,
  'parentId' | 'parentType' | 'eventStartTime'
>;

export type CreateRsvpOptions = {
  onSuccess?(): void;
  onError?(): void;
};

export function useCreateRsvp({ onSuccess, onError }: CreateRsvpOptions = {}) {
  const authStore = useAuthStore();
  const graphqlClient = useGraphqlClient();
  const owner = authStore.useTracked.userId();
  const queryClient = useQueryClient();
  const updateSocialProof = useUpdateSocialProofInStore();
  const updateMeetup = useUpdateMeetupInStore();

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

      throwGraphqlError(response.errors);

      return response.data as unknown as EventRsvp;
    },
    async onMutate({ parentId, parentType }) {
      if (!owner) {
        return;
      }

      const rsvpQueryKey = getEventRsvpQueryKey(parentId, owner);
      const socialProofQueryKey = getSocialProofQueryKey(parentId);
      const isMeetup = parentType === EventRsvpParentType.MEETUP;

      await Promise.allSettled([
        queryClient.cancelQueries({ queryKey: rsvpQueryKey }),
        !isMeetup &&
          queryClient.cancelQueries({
            queryKey: socialProofQueryKey
          })
      ]);
      const previousRsvp = queryClient.getQueryData<EventRsvp | undefined>(
        rsvpQueryKey
      );
      const previousSocialProof = queryClient.getQueryData<
        SocialProofQueryResponse | undefined
      >(socialProofQueryKey);
      let onMeetupUpdateError = null;

      queryClient.setQueryData<EventRsvp | undefined>(rsvpQueryKey, {
        parentId,
        socialProofId: parentId,
        owner,
        userProfileId: owner,
        id: v4()
      } as unknown as EventRsvp);

      if (isMeetup) {
        const result = await updateMeetup(parentId, (old) => {
          old.rsvpCount = (old?.rsvpCount ?? 0) + 1;
        });
        onMeetupUpdateError = result.onError;
      } else {
        updateSocialProof(parentId, (old) => ({
          rsvpCount: (old?.rsvpCount ?? 0) + 1
        }));
      }

      return { previousRsvp, onMeetupUpdateError, previousSocialProof };
    },
    onError(_, { parentId, parentType }, context) {
      onError?.();
      const rsvpQueryKey = getEventRsvpQueryKey(parentId, owner);
      const socialProofQueryKey = getSocialProofQueryKey(parentId);
      const isMeetup = parentType === EventRsvpParentType.MEETUP;

      if (context?.previousRsvp) {
        queryClient.setQueryData<EventRsvp | undefined>(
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
      onSuccess?.();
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
