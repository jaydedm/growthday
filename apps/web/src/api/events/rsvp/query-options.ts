import { GraphqlClient } from '@/libs/amplify/types';
import type { Schema } from '@/schema';

type EventRSVP = Schema['EventRsvp']['type'];

export const getEventRsvpQueryKey = (
  parentId: EventRSVP['parentId'],
  owner: string | null | undefined
) => ['GetRSVP', { parentId, owner }];

export function getEventRsvpQuery(
  parentId: EventRSVP['parentId'],
  owner: string | null | undefined,
  graphql: GraphqlClient
) {
  return {
    queryKey: getEventRsvpQueryKey(parentId, owner),
    enabled: Boolean(parentId && owner),
    queryFn: async () => {
      if (!parentId || !owner) {
        return null;
      }
      const response = await graphql.models.EventRsvp.get({
        owner: owner || '',
        parentId: parentId || ''
      });

      if (response.errors?.length) {
        throw response.errors;
      }

      return response.data as EventRSVP | null;
    }
  };
}
