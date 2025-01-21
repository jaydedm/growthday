import {
  EntityVisibility,
  EventRsvpParentType,
  MeetupLiveState,
  ModelSortDirection,
  SearchMeetupsSortDirection
} from '@/__generated__/API';
import { GraphqlClient } from '@/libs/amplify/types';
import { compact } from 'lodash-es';
import { MeetupSelectedSet } from '../../../meetups/api/get/query-options';
import dayjs from 'dayjs';
import { GraphQLResult } from 'aws-amplify/api';

// Auto generated query has missing nested fields
export const searchMeetups = /* GraphQL */ `
  query SearchMeetups(
    $from: Int
    $hosting: Boolean
    $liveState: [String]
    $query: String
    $size: Int
    $sortDirection: SearchMeetupsSortDirection
    $sortField: String
    $visibility: [String]
  ) {
    searchMeetups(
      from: $from
      hosting: $hosting
      liveState: $liveState
      query: $query
      size: $size
      sortDirection: $sortDirection
      sortField: $sortField
      visibility: $visibility
    ) {
      agenda
      author {
        bio
        createdAt
        displayName
        owner
        publicProfileId
        totalCoinsCount
        profileImage {
          cdnId
          height
          url
          width
        }
        updatedAt
        __typename
      }
      chatRoomId
      createdAt
      duration
      endTime
      hostReferralId
      liveState
      owner
      roomUrl
      rsvpCount
      rsvps {
        nextToken
        __typename
      }
      slugId
      startTime
      thumbnail {
        height
        url
        width
        __typename
      }
      title
      updatedAt
      version
      visibility
      __typename
    }
  }
`;

export const ExploreMeetupsQueryKey = [
  'Community',
  'Meetups',
  'Explore'
] as const;

export type MeetupsSearchPaginatedResult = {
  meetups: MeetupSelectedSet[];
  nextPageParam: number | null | undefined;
};

export function searchExploreMeetupsQuery(graphqlClient: GraphqlClient) {
  return {
    initialPageParam: 0,
    queryKey: ExploreMeetupsQueryKey,
    async queryFn({ pageParam = 0 }) {
      const pageSize = 10;
      const { errors, data } = (await graphqlClient.graphql({
        query: searchMeetups,
        variables: {
          liveState: [MeetupLiveState.UPCOMING, MeetupLiveState.LIVE],
          visibility: [EntityVisibility.PUBLIC],
          from: pageParam || undefined,
          size: pageSize,
          sortField: 'startTime',
          sortDirection: SearchMeetupsSortDirection.asc
        }
      })) as GraphQLResult<{ searchMeetups: MeetupSelectedSet[] }>;

      if (errors && errors.length) {
        throw errors;
      }

      const nextPageParam =
        data.searchMeetups?.length === pageSize ? pageParam + pageSize : null;

      return {
        meetups: compact(data.searchMeetups) as unknown as MeetupSelectedSet[],
        nextPageParam
      };
    },
    getNextPageParam(prev: MeetupsSearchPaginatedResult) {
      return prev.nextPageParam;
    }
  };
}

export const HostingMeetupsQueryKey = [
  'Community',
  'Meetups',
  'Hosting'
] as const;

export function searchHostingMeetupsQuery(graphqlClient: GraphqlClient) {
  return {
    initialPageParam: 0,
    queryKey: HostingMeetupsQueryKey,
    async queryFn({ pageParam = 0 }) {
      const pageSize = 10;
      const { errors, data } = (await graphqlClient.graphql({
        query: searchMeetups,
        variables: {
          liveState: [
            MeetupLiveState.UPCOMING,
            MeetupLiveState.LIVE,
            MeetupLiveState.CANCELED,
            MeetupLiveState.ENDED
          ],
          visibility: [EntityVisibility.PRIVATE, EntityVisibility.PUBLIC],
          from: pageParam || undefined,
          size: pageSize,
          sortField: 'startTime',
          sortDirection: SearchMeetupsSortDirection.asc,
          hosting: true
        }
      })) as GraphQLResult<{ searchMeetups: MeetupSelectedSet[] }>;

      if (errors && errors.length) {
        throw errors;
      }

      const nextPageParam =
        data.searchMeetups?.length === pageSize ? pageParam + pageSize : null;

      return {
        meetups: compact(data.searchMeetups) as unknown as MeetupSelectedSet[],
        nextPageParam
      };
    },
    getNextPageParam(prev: MeetupsSearchPaginatedResult) {
      return prev.nextPageParam;
    }
  };
}

export const GoingMeetupsQueryKey = ['Community', 'Meetups', 'Going'] as const;

const goingMeetupSelectionSet = ['meetup.*', 'meetup.author.*'] as const;

export type RsvpSearchPaginatedResult = {
  meetups: MeetupSelectedSet[];
  nextPageParam: string | null | undefined;
};

export function searchGoingMeetupsQuery(
  owner: string,
  graphqlClient: GraphqlClient
) {
  return {
    initialPageParam: '',
    queryKey: GoingMeetupsQueryKey,
    async queryFn() {
      if (!owner) {
        return {
          meetups: [],
          nextPageParam: null
        } as RsvpSearchPaginatedResult;
      }
      const pageSize = 10;
      const { data, errors, nextToken } =
        // Fetch entries with GE filter. There are cases where the entries are fetched for other parent
        // Which is why a filter is applied later
        await graphqlClient.models.EventRsvp.listEventRsvpByOwnerAndParentTypeAndEventStartTimeAndCreatedAt(
          {
            owner,
            parentTypeEventStartTimeCreatedAt: {
              ge: {
                parentType: EventRsvpParentType.MEETUP,
                eventStartTime: dayjs.tz().subtract(1, 'hour').toISOString(),
                createdAt: ''
              }
            }
          },
          {
            sortDirection: ModelSortDirection.ASC,
            selectionSet: goingMeetupSelectionSet,
            limit: pageSize,
            filter: {
              parentType: { eq: EventRsvpParentType.MEETUP }
            }
          }
        );

      if (errors && errors.length) {
        throw errors;
      }

      // If empty pages are returned, we have found a page in sort order
      //  with entries that don't match the filter
      // So we can stop pagination at this point
      const nextPageParam = data.length > 0 ? nextToken : null;

      return {
        meetups: compact(
          data.map((eventRsvp) => eventRsvp.meetup)
        ) as unknown as MeetupSelectedSet[],
        nextPageParam
      };
    },
    getNextPageParam(prev: RsvpSearchPaginatedResult) {
      return prev.nextPageParam;
    }
  };
}
