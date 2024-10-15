import { getEntityQueryKey } from '@/api/entities/query-options';
import { useGraphqlClient } from '@/libs/amplify/client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { produce } from 'immer';
import { EntityItem } from '@/api/entities/types';
import { v4 } from 'uuid';
import type { Schema } from '@/schema';
import { getMeetupQueryKey, MeetupSelectedSet } from './get/query-options';

export function useUpdateMeetup() {
  const graphqlClient = useGraphqlClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: Schema['Meetup']['updateType']) => {
      const response = await graphqlClient.models.Meetup.update(input);
      if (response.errors?.length) {
        throw response.errors;
      }

      return response.data;
    },
    // Optimistic update configuration
    onMutate: async (input) => {
      // Create a query key once and reuse it
      const queryKey = getMeetupQueryKey(input.slugId);

      // Cancel any outgoing refetches for the `meetup` query
      await queryClient.cancelQueries({ queryKey });

      // Snapshot the previous value so we can rollback if the mutation fails
      const previousData =
        queryClient.getQueryData<MeetupSelectedSet>(queryKey);

      // Optimistically update the cache with the new data
      queryClient.setQueryData<MeetupSelectedSet | undefined>(
        queryKey,
        (oldData) => {
          if (!oldData) return oldData;

          return produce(oldData, (draft) => {
            draft.title = input.title ?? draft.title;
            draft.agenda = input.agenda ?? draft.agenda;
            draft.duration = input.duration ?? draft.duration;
          });
        }
      );

      // Return the snapshot of the previous value for potential rollback
      return { previousData };
    },
    // On failure, rollback to the previous state
    onError: (_, input, context) => {
      if (!context) {
        return;
      }

      const { previousData } = context;
      const queryKey = getEntityQueryKey({ slugId: input.slugId });
      // Rollback to the previous data if the mutation fails
      queryClient.setQueryData(queryKey, previousData);
    },
    // After mutation is settled (either success or error), refetch the query
    onSettled: (_, __, input) => {
      const queryKey = getEntityQueryKey({ slugId: input.slugId });
      queryClient.invalidateQueries({ queryKey });
    }
  });
}

/**
 * Hook to subscribe to updates for a specific meetup
 * @param slugId - The unique identifier for the meetup
 */
export function useOnMeetupUpdate(slugId: string) {
  const graphqlClient = useGraphqlClient();
  const queryClient = useQueryClient();

  // Create a subscription to listen for changes to the assets
  // Needs a separate subscription since the meetup update mutation does not contain asset
  // And hence that is not sent in the subscription payload
  useEffect(() => {
    const subscription = graphqlClient.models.Meetup.onUpdate({
      selectionSet: ['liveState', 'slugId', 'roomUrl'],
      filter: {
        slugId: {
          eq: slugId
        }
      }
    }).subscribe({
      next: async (data) => {
        const queryKey = getEntityQueryKey({ slugId });
        await queryClient.cancelQueries({ queryKey });

        // Update the query cache with the new data
        queryClient.setQueryData<MeetupSelectedSet | undefined>(
          queryKey,
          (old) => {
            if (!old) {
              return old;
            }

            // Use Immer to create a new immutable state
            return produce(old, (draft) => {
              draft.liveState = data.liveState;
            });
          }
        );
      }
    });

    // Cleanup function to unsubscribe when the component unmounts
    return () => {
      subscription.unsubscribe();
    };
  }, [
    graphqlClient.models.Entity,
    graphqlClient.models.Meetup,
    queryClient,
    slugId
  ]);
}
