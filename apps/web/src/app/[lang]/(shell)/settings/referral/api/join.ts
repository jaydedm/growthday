import { getReferralProfileQueryKey } from '@/api/referrals/get-referrals';
import { useGraphqlClient } from '@/libs/amplify/client';
import { useAuthStore } from '@/stores/auth-store-provider';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ReferralProfile } from '../types';

export function useJoinReferralProgram() {
  const graphqlClient = useGraphqlClient();
  const queryClient = useQueryClient();
  const authStore = useAuthStore();
  const owner = authStore.useTracked.userId() ?? '';
  return useMutation({
    mutationFn: async (paypalEmail: string) => {
      const { data, errors } =
        await graphqlClient.mutations.joinReferralProgram({ paypalEmail });

      if (errors?.length) {
        throw errors;
      }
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
