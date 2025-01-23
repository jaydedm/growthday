import {
  MeetupLiveState,
  StartMeetupMutationVariables
} from '@/__generated__/API';
import { useGraphqlClient } from '@/libs/amplify/client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useUpdateMeetupInStore } from './use-update-meetup-in-store';
import { throwGraphqlError } from '@/utils/throw-graphql-error';

/**
 * Hook for starting a meetup
 * @returns Mutation object for starting a meetup
 */
export function useStartMeetup() {
  const graphql = useGraphqlClient();
  const queryClient = useQueryClient();
  const updateMeetup = useUpdateMeetupInStore();

  return useMutation({
    /**
     * Mutation function to start a meetup
     * @param input - Input variables for the startMeetup mutation
     * @returns The response data from the mutation
     */
    async mutationFn(input: StartMeetupMutationVariables) {
      const response = await graphql.mutations.startMeetup(input);
      throwGraphqlError(response.errors);
      return response.data;
    },
    /**
     * Callback function executed on successful mutation
     * @param _ - Unused parameter (mutation result)
     * @param input - Input variables used for the mutation
     */
    onSuccess: async (data, input) => {
      updateMeetup(input.slugId, (old) => {
        old.roomUrl = data?.url ?? null;
        old.liveState = MeetupLiveState.LIVE;
      });
    }
  });
}
