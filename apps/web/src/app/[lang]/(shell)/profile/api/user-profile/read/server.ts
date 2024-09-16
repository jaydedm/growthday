'use server';
import {
  UserProfileQueryKey,
  UserProfileSelectionSetResponse,
  userProfileSelectionSet
} from '@/app/[lang]/(shell)/profile/api/user-profile/read/query-options';
import { getServerGraphqlClient } from '@/libs/amplify/server';
import { getServerQueryClient } from '@/libs/react-query/server';
import { auth } from '@/auth';

/**
 * Utility to populate current user's public profile on server side
 */
export async function getCurrentUserProfile() {
  const session = await auth();
  const owner = session?.user.sub;
  const graphql = await getServerGraphqlClient();
  const queryClient = getServerQueryClient();

  if (!owner) {
    return null;
  }

  return queryClient.fetchQuery({
    queryKey: UserProfileQueryKey({ owner }),
    async queryFn() {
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

      return response.data as UserProfileSelectionSetResponse;
    }
  });
}

/**
 * Utility to populate user's public profile by public profile ID on server side
 */
export async function getUserProfileById(
  id: UserProfileSelectionSetResponse['publicProfileId'] | null | undefined
) {
  const graphql = await getServerGraphqlClient();
  const queryClient = getServerQueryClient();

  if (!id) {
    return null;
  }

  return queryClient.fetchQuery({
    queryKey: UserProfileQueryKey({ publicProfileId: id }),
    async queryFn() {
      const response =
        await graphql.models.UserProfile.listUserProfileByPublicProfileId(
          {
            publicProfileId: id
          },
          {
            selectionSet: userProfileSelectionSet
          }
        );

      if (response.errors?.length) {
        throw response.errors;
      }

      return response.data?.at(0) as
        | UserProfileSelectionSetResponse
        | null
        | undefined;
    }
  });
}
