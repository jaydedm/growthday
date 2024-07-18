import { GetReferralQueryKey } from './get';
import { useGraphqlClient } from '@/utils/amplify-utils-client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ReferralProfile } from '../types';

export function useUpdateReferralProfile() {
  const graphqlClient = useGraphqlClient();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (variables: Partial<NonNullable<ReferralProfile>>) => {
      const { data, errors } =
        await graphqlClient.mutations.updateReferralProfile(variables);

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
