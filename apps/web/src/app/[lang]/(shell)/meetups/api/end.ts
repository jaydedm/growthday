import { MeetupLiveState, UpdateMeetupInput } from '@/__generated__/API';
import { useGraphqlClient } from '@/libs/amplify/client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { produce } from 'immer';
import { getMeetupQueryKey, MeetupSelectedSet } from './get/query-options';
import { useUpdateMeetupInStore } from './use-update-meetup-in-store';
import { throwGraphqlError } from '@/utils/throw-graphql-error';

/**
 * Hook for ending a meetup
 */
export function useEndMeetup() {
  const graphql = useGraphqlClient();
  const queryClient = useQueryClient();
  const updateMeetup = useUpdateMeetupInStore();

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
      throwGraphqlError(response.errors);
      return response.data;
    },
    onSuccess: async (_, variables) => {
      updateMeetup(variables.slugId, (old) => {
        old.liveState = MeetupLiveState.ENDED;
      });
    }
  });
}
