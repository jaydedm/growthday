'use server'

import { getServerQueryClient } from '@/utils/react-query-server';
import { getServerGraphqlClient } from '@/utils/amplify-utils-server';
import { GetEntityFilterInput, getEntityQueryKey } from './query-options';
import { EntityItem } from './types';
import { searchEntitySelectionSet } from './types';

export async function getReplay(replaySlugId: string) {
  const variables: GetEntityFilterInput = {
    slugId: replaySlugId,
  };
  const response = await getServerQueryClient().fetchQuery({
    queryKey: getEntityQueryKey(variables),
    async queryFn() {
      const { data: entity, errors } =
        await getServerGraphqlClient().models.Entity.get(
          { slugId: variables.slugId },
          { selectionSet: searchEntitySelectionSet }
        );
      if (errors?.length) {
        throw errors;
      }
      return entity as EntityItem;
    },
  });

  return response;
}
