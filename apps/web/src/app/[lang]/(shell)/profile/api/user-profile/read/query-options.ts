import { SelectionSet } from 'aws-amplify/api';
import { GraphqlClient } from '@/libs/amplify/types';
import type { Schema } from '@/schema';

type UserProfile = Schema['UserProfile']['type'];

export const userProfileSelectionSet = [
  'bio',
  'createdAt',
  'displayName',
  'profileImage.*',
  'badges.*',
  'totalCoinsCount',
  'cover.*',
  'publicProfileId',
  'socialMediaLinks.*',
  'attributes.*'
] as const;

export type UserProfileSelectionSetResponse = SelectionSet<
  Schema['UserProfile']['type'],
  typeof userProfileSelectionSet
>;

export type UserProfileQueryInput = Partial<
  Pick<UserProfile, 'publicProfileId' | 'owner'>
>;

export const UserProfileQueryKey = (input: UserProfileQueryInput) => [
  'user-profile',
  input
];

/**
 * Tanstack Query options for query to fetch current user's profile. Can be used for building queries with
 * useQuery, useSuspenseQuery, client.fetchQuery and client.prefetchQuery
 * @param owner - Profile owner ID
 * @param graphql - graphql client
 * @returns
 */
export function getCurrentUserProfileQuery(
  owner: string | null | undefined,
  graphql: GraphqlClient
) {
  return {
    queryKey: UserProfileQueryKey({ owner: owner ?? '' }),
    async queryFn() {
      if (!owner) {
        return null;
      }
      const response = await graphql.models.UserProfile.get(
        {
          owner: owner ?? ''
        },
        {
          selectionSet: userProfileSelectionSet
        }
      );

      if (response.errors?.length) {
        throw response.errors;
      }

      return response.data as UserProfileSelectionSetResponse | null;
    }
  };
}

/**
 * Tanstack Query options for query to fetch user's profile by public profile ID. Can be used for building queries with
 * useQuery, useSuspenseQuery, client.fetchQuery and client.prefetchQuery
 * @param publicProfileId - user's public profile ID
 * @param graphql - graphql client
 * @returns
 */
export function getUserProfileByIdQuery(
  publicProfileId: string | null | undefined,
  graphql: GraphqlClient
) {
  return {
    enabled: !!publicProfileId,
    queryKey: UserProfileQueryKey({ publicProfileId: publicProfileId ?? '' }),
    async queryFn() {
      if (!publicProfileId) {
        return null;
      }
      const response =
        await graphql.models.UserProfile.listUserProfileByPublicProfileId(
          {
            publicProfileId: publicProfileId ?? ''
          },
          {
            selectionSet: userProfileSelectionSet
          }
        );

      if (response.errors?.length) {
        throw response.errors;
      }

      return response.data[0] as UserProfileSelectionSetResponse | null;
    }
  };
}
