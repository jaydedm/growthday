import { useGraphqlClient } from '@/libs/amplify/client';
import type { Schema } from '@/schema';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { produce } from 'immer';
import { useEffect } from 'react';
import { getMeetupQueryKey, MeetupSelectedSet } from './get/query-options';
import { useUpdateMeetupInStore } from './use-update-meetup-in-store';
import { throwGraphqlError } from '@/utils/throw-graphql-error';

export function useUpdateMeetup() {
  const graphqlClient = useGraphqlClient();
  const queryClient = useQueryClient();
  const updateMeetup = useUpdateMeetupInStore();

  return useMutation({
    mutationFn: async (input: Schema['Meetup']['updateType']) => {
      const response = await graphqlClient.models.Meetup.update(input);
      throwGraphqlError(response.errors);

      return response.data;
    },
    // Optimistic update configuration
    onMutate: async (input) => {
      const result = await updateMeetup(input.slugId, (old) => {
        old.title = input.title ?? old.title;
        old.agenda = input.agenda ?? old.agenda;
        old.duration = input.duration ?? old.duration;
        old.liveState = input.liveState ?? old.liveState;
      });
      // Return the snapshot of the previous value for potential rollback
      return { onError: result.onError };
    },
    // On failure, rollback to the previous state
    onError: (_, __, context) => {
      context?.onError;
    }
  });
}

/**
 * Hook to subscribe to updates for a specific meetup
 * @param slugId - The unique identifier for the meetup
 */
export function useOnMeetupUpdate(slugId?: string) {
  const graphqlClient = useGraphqlClient();
  const queryClient = useQueryClient();
  const updateMeetup = useUpdateMeetupInStore();

  // Create a subscription to listen for changes to the assets
  // Needs a separate subscription since the meetup update mutation does not contain asset
  // And hence that is not sent in the subscription payload
  useEffect(() => {
    const subscription = graphqlClient.models.Meetup.onUpdate({
      selectionSet: ['liveState', 'slugId', 'roomUrl'],
      filter: slugId
        ? {
            slugId: {
              eq: slugId
            }
          }
        : undefined
    }).subscribe({
      next: async (data) => {
        await updateMeetup(data.slugId, (old) => {
          old.liveState = data?.liveState ?? old.liveState;
          old.roomUrl = data?.roomUrl ?? old.roomUrl;
        });
      }
    });

    // Cleanup function to unsubscribe when the component unmounts
    return () => {
      subscription.unsubscribe();
    };
  }, [graphqlClient.models.Meetup, slugId, updateMeetup]);
}
