import { useMutation } from '@tanstack/react-query';
import {
  updateUserAttributes,
  UpdateUserAttributesInput,
} from '@aws-amplify/auth';
import { authStore } from '@/stores/auth-store';

export function useUpdateUserAttributes() {
  return useMutation({
    mutationFn(input: UpdateUserAttributesInput) {
      return updateUserAttributes(input);
    },
    async onSuccess(_, attributes) {
      // Update user throughout the app to reflect changes like timezone in realtime
      const user = authStore.get.user();
      if (user) {
        authStore.set.userState({ ...user, ...attributes });
      }
    },
  });
}
