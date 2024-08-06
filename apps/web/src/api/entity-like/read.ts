import { Entity, EntityLike } from '@/__generated__/API';
import { useQuery } from '@tanstack/react-query';
import { useGraphqlClient } from '@/utils/amplify-utils-client';
import { authStore } from '@/stores/auth-store';
import type { Schema } from '@/schema';
import { SelectionSet } from 'aws-amplify/data';

export const getUserEntityLikeQueryKey = (entityId: Entity['slugId']) => [
  'entity-like',
  'user-entity-like',
  entityId
];

const entityLikeSelectionSet = ['userProfileId', 'entityId', 'id'] as const;

export type EntityLikeSelectionSetResponse = SelectionSet<
  Schema['EntityLike']['type'],
  typeof entityLikeSelectionSet
>;

/**
 * Custom hook to fetch user entity likes using React Query.
 *
 * @param entityId - The ID of the entity.
 * @returns The entry like object for current entity Id and user Id
 */
export function useGetUserEntityLike(entityId: Entity['slugId']) {
  const graphql = useGraphqlClient();
  const userId = authStore.useTracked.userId();

  return useQuery<EntityLikeSelectionSetResponse | null>({
    queryKey: getUserEntityLikeQueryKey(entityId),
    enabled: !!userId,
    queryFn: async () => {
      if (!userId) {
        return null;
      }

      const response =
        await graphql.models.EntityLike.listEntityLikeByEntityIdAndUserProfileId(
          {
            entityId,
            userProfileId: { eq: userId }
          },
          {
            selectionSet: entityLikeSelectionSet
          }
        );

      if (response.errors?.length) {
        throw response.errors;
      }

      return response.data[0] ?? null;
    }
  });
}
