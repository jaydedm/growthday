import { useQuery } from '@tanstack/react-query';
import { authStore } from '@/stores/auth-store';
import { useGraphqlClient } from '@/utils/amplify-utils-client';
import {
  UserProfileQueryKey,
  UserProfileSelectionSetResponse,
  userProfileSelectionSet
} from '@/app/[lang]/(shell)/profile/api/user-profile/read/query-options';

/**
 * Hook to get current user's public profile
 */
export function useGetCurrentUserProfile() {
  const owner = authStore.useTracked.userId();
  const graphql = useGraphqlClient();
  return useQuery({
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
    },
    enabled: !!owner
  });
}

/**
 * Hook to get a user's public profile from publicProfileId
 */
export function useGetUserProfileById(
  publicProfileId: string | null | undefined
) {
  const graphql = useGraphqlClient();
  return useQuery({
    enabled: !!publicProfileId,
    queryKey: UserProfileQueryKey({ publicProfileId: publicProfileId ?? '' }),
    async queryFn() {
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

      return response.data[0] as UserProfileSelectionSetResponse;
    }
  });
}
