import { GraphqlClient } from '@/libs/amplify/types';
import type { DefaultError } from '@tanstack/query-core';
import { UseSuspenseQueryOptions } from '@tanstack/react-query';
import {
  GetUserProfileQueryKey,
  getUserProfileQueryKey
} from './query-options';
import { UserProfile, userProfileSelectionSet } from './types';

export function getUserProfileQuery(
  graphqlClient: GraphqlClient,
  owner: string
): UseSuspenseQueryOptions<
  UserProfile | null,
  DefaultError,
  UserProfile | null,
  GetUserProfileQueryKey
> {
  const queryKey = getUserProfileQueryKey();
  return {
    queryKey,
    queryFn: async () => {
      if (!owner) {
        return null;
      }
      const { data, errors } = await graphqlClient.models.UserProfile.get(
        { owner },
        { selectionSet: userProfileSelectionSet }
      );
      if (errors?.length) {
        throw errors;
      }
      return data as UserProfile;
    }
  };
}
