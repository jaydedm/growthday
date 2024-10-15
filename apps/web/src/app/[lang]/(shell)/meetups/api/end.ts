import { MeetupLiveState, UpdateMeetupInput } from '@/__generated__/API';
import { useGraphqlClient } from '@/libs/amplify/client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { produce } from 'immer';
import { getMeetupQueryKey, MeetupSelectedSet } from './get/query-options';

/**
 * Hook for ending a meetup
 */
export function useEndMeetup() {
  const graphql = useGraphqlClient();
  const queryClient = useQueryClient();

  return useMutation({
    /**
     * Mutation function to end a meetup
     * @param input - Input variables for the endMeetup mutation
     * @returns the result of ending the meetup
     */
    async mutationFn(input: Pick<UpdateMeetupInput, 'slugId'>) {
      const response = await graphql.models.Meetup.update({
        ...input,
        liveState: MeetupLiveState.ENDED
      });
      if (response.errors?.length) {
        throw response.errors;
      }
      return response.data;
    },
    onSuccess: async (_, variables) => {
      const queryKey = getMeetupQueryKey(variables.slugId);
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({
        queryKey
      });

      // Update the meetup's liveState to 'ended' in the cache
      queryClient.setQueryData<MeetupSelectedSet | undefined>(
        queryKey,
        (oldData) =>
          produce(oldData, (draft) => {
            if (draft) {
              draft.liveState = MeetupLiveState.ENDED;
            }
          })
      );
    }
  });
}
