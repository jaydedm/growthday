import { GraphqlClient } from '@/libs/amplify/types';
import type { Schema } from '@/schema';
import { throwGraphqlError } from '@/utils/throw-graphql-error';
import { SelectionSet } from 'aws-amplify/api';

const EventRsvpSelectionSet = ['parentId', 'parentType', 'eventStartTime'] as const

export type EventRSVP = SelectionSet<Schema['EventRsvp']['type'], typeof EventRsvpSelectionSet>;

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
      const response = await graphql.models.EventRsvp.get(
        {
          owner: owner || '',
          parentId: parentId || ''
        },
        {
          selectionSet: EventRsvpSelectionSet
        }
      );

      throwGraphqlError(response.errors);

      return response.data as EventRSVP | null;
    }
  };
}
