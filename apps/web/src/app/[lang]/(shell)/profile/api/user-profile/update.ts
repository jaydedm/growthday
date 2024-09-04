import { setBrazeUserAttributes } from '@/libs/braze/set-user-attributes';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { UpdateUserProfileInput } from '@/__generated__/API';
import { useGraphqlClient } from '@/libs/amplify/client';
import { authStore } from '@/stores/auth-store';
import {
  UserProfileQueryKey,
  UserProfileSelectionSetResponse
} from '@/app/[lang]/(shell)/profile/api/user-profile/read/query-options';

/**
 * Custom hook for updating user profile data.
 * @returns Mutation for updating user profile data.
 */
export function useUpdateUserProfile() {
  const graphql = useGraphqlClient();
  const userId = authStore.useTracked.userId();
  const queryClient = useQueryClient();

  return useMutation({
    async mutationFn(
      input: Pick<
        UpdateUserProfileInput,
        'displayName' | 'bio' | 'profileImage' | 'cover' | 'socialMediaLinks'
      >
    ) {
      if (!userId) {
        return null;
      }
      const response = await graphql.models.UserProfile.update({
        owner: userId,
        ...input
      });

      if (response.errors?.length) {
        throw response.errors;
      }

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
    },
    onSuccess(data, _variables, context) {
      if (
        data?.displayName &&
        context?.previousUserProfile?.displayName !== data.displayName
      ) {
        setBrazeUserAttributes({ name: data.displayName });
      }
    }
  });
}
