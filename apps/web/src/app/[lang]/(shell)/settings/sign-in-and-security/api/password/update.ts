import { useMutation } from '@tanstack/react-query';
import { updatePassword, UpdatePasswordInput } from '@aws-amplify/auth';

/**
 * Custom hook for updating user's password.
 * @returns A mutation result object from React Query's useMutation hook.
 */
export function useUpdatePassword() {
  return useMutation({
    mutationFn(input: UpdatePasswordInput) {
      return updatePassword(input);
    },
  });
}
