import { useQuery } from '@tanstack/react-query';
import { UserProfile } from '@/__generated__/API';
import { authStore } from '@/stores/auth-store';
import { useGraphqlClient } from '@/utils/amplify-utils-client';
import { SelectionSet } from 'aws-amplify/data';

export const userProfileSelectionSet = [
  'bio',
  'createdAt',
  'displayName',
  'profileImage.*',
  'publicProfileId',
  'socialMediaLinks.*'
] as const;

export type UserProfileSelectionSetResponse = SelectionSet<
  UserProfile,
  typeof userProfileSelectionSet
>;

export const UserProfileQueryKey = (
  input: Partial<Pick<UserProfile, 'publicProfileId' | 'owner'>>
) => ['user-profile', input];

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
export function useGetUserProfileById(publicProfileId: string) {
  const graphql = useGraphqlClient();
  return useQuery({
    queryKey: UserProfileQueryKey({ publicProfileId }),
    async queryFn() {
      const response =
        await graphql.models.UserProfile.listUserProfileByPublicProfileId(
          {
            publicProfileId: publicProfileId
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
