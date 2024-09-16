import { getEntityQueryKey } from '@/api/entities/query-options';
import { useGraphqlClient } from '@/libs/amplify/client';
import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { produce } from 'immer';
import { EntityItem } from '@/api/entities/types';
import { v4 } from 'uuid';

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
    const subscription = graphqlClient.models.Entity.onUpdate({
      selectionSet: ['liveState', 'slugId'],
      filter: {
        slugId: {
          eq: slugId
        }
      }
    }).subscribe({
      next: (data) => {
        // Update the query cache with the new data
        queryClient.setQueryData<EntityItem | undefined>(
          getEntityQueryKey({ slugId }),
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
  }, [graphqlClient.models.Entity, queryClient, slugId]);

  useEffect(() => {
    // Create a subscription to listen for updates to the Entity
    const subscription = graphqlClient.models.Asset.onCreate({
      selectionSet: ['title', 'locator', 'assetType'],
      filter: {
        entityId: {
          eq: slugId
        }
      }
    }).subscribe({
      next: (data) => {
        // Update the query cache with the new data
        queryClient.setQueryData<EntityItem | undefined>(
          getEntityQueryKey({ slugId }),
          (old) => {
            if (!old) {
              return old;
            }

            // Use Immer to create a new immutable state
            return produce(old, (draft) => {
              // Auto generated id since ID is not sent during create mutation
              // And is not served by amplify in the subscription. Id is also not used in UI logic
              draft.assets = [{ id: v4(), ...data }];
            });
          }
        );
      }
    });

    // Cleanup function to unsubscribe when the component unmounts
    return () => {
      subscription.unsubscribe();
    };
  }, [graphqlClient.models.Asset, queryClient, slugId]);
}
