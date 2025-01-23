import { useMutation, useQueryClient } from '@tanstack/react-query';
import { UpdateUserProfileInput } from '@/__generated__/API';
import { useGraphqlClient } from '@/libs/amplify/client';
import { useAuthStore } from '@/stores/auth-store-provider';
import {
  UserProfileQueryKey,
  UserProfileSelectionSetResponse
} from '@/app/[lang]/(shell)/profile/api/user-profile/read/query-options';
import { throwGraphqlError } from '@/utils/throw-graphql-error';

/**
 * Custom hook for updating user profile data.
 * @returns Mutation for updating user profile data.
 */
export function useUpdateUserProfile() {
  const authStore = useAuthStore();
  const graphql = useGraphqlClient();
  const userId = authStore.useTracked.userId();
  const queryClient = useQueryClient();

  return useMutation({
    async mutationFn(
      input: Pick<
        UpdateUserProfileInput,
        | 'displayName'
        | 'bio'
        | 'profileImage'
        | 'cover'
        | 'socialMediaLinks'
        | 'attributes'
      >
    ) {
      if (!userId) {
        return null;
      }
      const response = await graphql.models.UserProfile.update({
        owner: userId,
        ...input
      });

      throwGraphqlError(response.errors);

      return response.data;
    },
    async onMutate(input) {
      const userProfileKey = UserProfileQueryKey({ owner: userId });

      const previousUserProfile = queryClient.getQueryData<
        UserProfileSelectionSetResponse | undefined
      >(userProfileKey);

      await queryClient.cancelQueries({ queryKey: userProfileKey });

      queryClient.setQueryData<UserProfileSelectionSetResponse | undefined>(
        userProfileKey,
        (old) => {
          if (!old) {
            return old;
          }

          return { ...old, ...input } as UserProfileSelectionSetResponse;
        }
      );

      return { previousUserProfile };
    },
    onError(_error, _variables, context) {
      if (context?.previousUserProfile) {
        queryClient.setQueryData<UserProfileSelectionSetResponse | undefined>(
          UserProfileQueryKey({ owner: userId }),
          context.previousUserProfile
        );
      }
    }
  });
}
