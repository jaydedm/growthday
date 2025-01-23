import { getReferralProfileQueryKey } from '@/api/referrals/get-referrals';
import { useAuthStore } from '@/stores/auth-store-provider';
import { useGraphqlClient } from '@/libs/amplify/client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ReferralProfile } from '../types';
import { throwGraphqlError } from '@/utils/throw-graphql-error';

export function useUpdateReferralProfile() {
  const graphqlClient = useGraphqlClient();
  const queryClient = useQueryClient();
  const authStore = useAuthStore();
  const owner = authStore.useTracked.userId() ?? '';
  return useMutation({
    mutationFn: async (variables: Partial<NonNullable<ReferralProfile>>) => {
      const { data, errors } =
        await graphqlClient.mutations.updateReferralProfile(variables);

      throwGraphqlError(errors);
      return data;
    },
    onSuccess: (data) => {
      queryClient.setQueryData<ReferralProfile>(
        getReferralProfileQueryKey(owner),
        data
      );
    }
  });
}
