import { useMutation } from '@tanstack/react-query';
import { UpdateUserProfileInput } from '@/__generated__/API';
import { useGraphqlClient } from '@/utils/amplify-utils-client';
import { authStore } from '@/stores/auth-store';

/**
 * Custom hook for updating user profile data.
 * @returns Mutation for updating user profile data.
 */
export function useUpdateUserProfile() {
  const graphql = useGraphqlClient();
  const userId = authStore.useTracked.userId();

  return useMutation({
    async mutationFn(
      input: Omit<UpdateUserProfileInput, 'owner' | 'publicProfileId'>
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
    }
  });
}
