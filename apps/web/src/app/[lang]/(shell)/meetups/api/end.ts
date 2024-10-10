import {
  EntityLiveState,
  MeetupLiveState,
  UpdateMeetupInput
} from '@/__generated__/API';
import { getEntityQueryKey } from '@/api/entities/query-options';
import { EntityItem } from '@/api/entities/types';
import { useGraphqlClient } from '@/libs/amplify/client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { produce } from 'immer';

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
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({
        queryKey: getEntityQueryKey({ slugId: variables.slugId })
      });

      // Update the meetup's liveState to 'ended' in the cache
      queryClient.setQueryData<EntityItem | undefined>(
        getEntityQueryKey({ slugId: variables.slugId }),
        (oldData) =>
          produce(oldData, (draft) => {
            if (draft) {
              draft.liveState = EntityLiveState.ENDED;
            }
          })
      );
    }
  });
}
