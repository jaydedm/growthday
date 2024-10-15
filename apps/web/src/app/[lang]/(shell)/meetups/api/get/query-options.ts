import { GraphqlClient } from '@/libs/amplify/types';
import type { Schema } from '@/schema';
import { SelectionSet } from 'aws-amplify/api';

export const meetupsSelectionSet = [
  'slugId',
  'title',
  'agenda',
  'duration',
  'startTime',
  'liveState',
  'roomUrl',
  'author.displayName',
  'author.publicProfileId',
  'author.profileImage.*',
  'socialProof.rsvpCount',
  'thumbnail.*'
] as const;

export type MeetupSelectedSet = SelectionSet<
  Schema['Meetup']['type'],
  typeof meetupsSelectionSet
>;

export const getMeetupQueryKey = (slugId: MeetupSelectedSet['slugId']) => [
  'GetMeetup',
  { slugId }
];

export function getMeetupQuery(
  slugId: MeetupSelectedSet['slugId'],
  graphql: GraphqlClient
) {
  return {
    queryKey: getMeetupQueryKey(slugId),
    enabled: Boolean(slugId),
    queryFn: async () => {
      if (!slugId) {
        return null;
      }
      const response = await graphql.models.Meetup.get(
        { slugId },
        {
          selectionSet: meetupsSelectionSet
        }
      );

      if (response.errors?.length) {
        throw response.errors;
      }

      return response.data;
    }
  };
}
