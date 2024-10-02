import { SelectionSet } from 'aws-amplify/api';
import type { Schema } from '../../../../data/resource';
import { appsyncClient } from '../../../utils/appsync-client';
import { AppsyncQuery } from '../../../types/graphql-types';

/**
 * Array of entity fields to be selected in the GraphQL query. Has fields required for
 * meetups related functionalities. Validating meetups host requires the public profile ID
 * Other fields are needed to created the Daily.co room. Reusable constant to create typings
 * of the fetched response
 */
const entitySelectionSet = [
  'authorPublicProfileId',
  'slugId',
  'startTime',
  'duration'
] as const;
const entityAssetSelectionSet = ['assetType', 'locator'] as const;

type MeetupSelectedSet = SelectionSet<
  Schema['Entity']['type'],
  typeof entitySelectionSet
> & {
  assets: {
    items: Array<
      SelectionSet<Schema['Asset']['type'], typeof entityAssetSelectionSet>
    >;
  };
};

export const getMeetupQuery = /* GraphQL */ `
  query GetMeetup($slugId: ID!) {
    getEntity(slugId: $slugId) {
      ${entitySelectionSet.join('\n')}
      assets{
        items{
          ${entityAssetSelectionSet.join('\n')}
        }
      }
    }
  }
` as AppsyncQuery<
  { slugId: string },
  {
    getEntity: MeetupSelectedSet;
  }
>;

/**
 * @param slugId - The unique identifier for the meetup
 * @returns - The meetup entity
 * @throws - Throws an error if the GraphQL query fails
 */
export async function getMeetup(slugId: string) {
  const entityResponse = await appsyncClient.graphql({
    query: getMeetupQuery,
    variables: {
      slugId
    }
  });

  // Check for errors in the response
  if (entityResponse.errors?.length) {
    throw entityResponse.errors;
  }

  return entityResponse.data?.getEntity ?? null;
}

/**
 * Array of user profile fields to be selected in the GraphQL query. Reusable constant to create typings
 * of the fetched response
 */
const publicProfileSelectionSet = ['publicProfileId', 'displayName'] as const;

export type CurrentUserPublicProfileSelectedSet = SelectionSet<
  Schema['UserProfile']['type'],
  typeof publicProfileSelectionSet
>;

export const getUserProfileQuery = /* GraphQL */ `
  query GetUserProfile($userId: String!) {
    getUserProfile(owner: $userId) {
      ${publicProfileSelectionSet.join('\n')}
    }
  }
` as AppsyncQuery<
  { userId: string },
  {
    getUserProfile: CurrentUserPublicProfileSelectedSet;
  }
>;

/**
 * @param userId - The sub identifier for current user
 * @returns - The user's public profile
 * @throws - Throws an error if the GraphQL query fails
 */
export async function getUserProfile(userId: string) {
  const entityResponse = await appsyncClient.graphql({
    query: getUserProfileQuery,
    variables: {
      userId
    }
  });

  // Check for errors in the response
  if (entityResponse.errors?.length) {
    throw entityResponse.errors;
  }

  return entityResponse.data?.getUserProfile ?? null;
}
