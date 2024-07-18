import { GetReferralQueryKey } from './get';
import { useGraphqlClient } from '@/utils/amplify-utils-client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ReferralProfile } from '../types';

export function useJoinReferralProgram() {
  const graphqlClient = useGraphqlClient();
  const queryClient = useQueryClient();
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
      queryClient.setQueryData<ReferralProfile>(GetReferralQueryKey, data);
    }
  });
}
