import { SelectionSet } from 'aws-amplify/api';
import type { Schema } from '../../../../data/resource';
import { appsyncClient } from '../../../utils/appsync-client';
import { AppsyncQuery } from '../../../types/graphql-types';

/**
 * Array of meetup fields to be selected in the GraphQL query. These fields are needed to created the Daily.co room.
 * Reusable constant to create typings of the fetched response
 */
const meetupSelectionSet = [
  'slugId',
  'startTime',
  'duration',
  'roomUrl',
  'owner',
  'version',
  'rsvpCount'
] as const;

type MeetupSelectedSet = SelectionSet<
  Schema['Meetup']['type'],
  typeof meetupSelectionSet
>;

export const getMeetupQuery = /* GraphQL */ `
  query GetMeetup($slugId: ID!) {
    getMeetup(slugId: $slugId) {
      ${meetupSelectionSet.join('\n')}
    }
  }
` as AppsyncQuery<
  { slugId: string },
  {
    getMeetup: MeetupSelectedSet;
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

  return entityResponse.data?.getMeetup ?? null;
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
