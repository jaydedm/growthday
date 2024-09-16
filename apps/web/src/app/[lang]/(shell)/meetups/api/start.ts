import {
  AssetType,
  EntityLiveState,
  StartMeetupMutationVariables
} from '@/__generated__/API';
import { getEntityQueryKey } from '@/api/entities/query-options';
import { EntityItem } from '@/api/entities/types';
import { useGraphqlClient } from '@/libs/amplify/client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { produce } from 'immer';
import { v4 } from 'uuid';

/**
 * Hook for starting a meetup
 * @returns Mutation object for starting a meetup
 */
export function useStartMeetup() {
  const graphql = useGraphqlClient();
  const queryClient = useQueryClient();

  return useMutation({
    /**
     * Mutation function to start a meetup
     * @param input - Input variables for the startMeetup mutation
     * @returns The response data from the mutation
     */
    async mutationFn(input: StartMeetupMutationVariables) {
      const response = await graphql.mutations.startMeetup(input);
      if (response.errors?.length) {
        throw response.errors;
      }
      return response.data;
    },
    /**
     * Callback function executed on successful mutation
     * @param _ - Unused parameter (mutation result)
     * @param input - Input variables used for the mutation
     */
    onSuccess: async (data, input) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({
        queryKey: getEntityQueryKey({ slugId: input.slugId })
      });

      // Optimistically update to the new value
      queryClient.setQueryData<EntityItem>(
        getEntityQueryKey({ slugId: input.slugId }),
        (old) =>
          produce(old, (draft) => {
            if (draft) {
              // Update the liveState of the entity to LIVE
              draft.liveState = EntityLiveState.LIVE;
              if (!draft.assets) {
                draft.assets = [];
              }
              draft.assets.push({
                assetType: AssetType.LIVE_ROOM_URL,
                locator: data?.url ?? '',
                title: '',
                id: v4()
              });
            }
          })
      );
    }
  });
}
