import { useQuery } from '@tanstack/react-query';
import { fetchUserAttributes } from '@aws-amplify/auth';

export const getUserAttributesQueryKey = ['user-attributes'];

export function useGetUserAttributes() {
  return useQuery({
    queryKey: getUserAttributesQueryKey,
    async queryFn() {
      return fetchUserAttributes();
    },
  });
}
