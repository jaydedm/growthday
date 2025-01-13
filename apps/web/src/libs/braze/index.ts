'use client';

import { useCurrentLocale } from '@/i18n';
import { useAuthStore } from '@/stores/auth-store-provider';
import { useEffect } from 'react';
import { useBrazeSdk } from './use-braze-sdk';

/**
 * A React component that initializes the Braze SDK on the client side.
 *
 * - This component make sure user id is set from the session object whenever user
 * logs in or if user is already logged in.
 * - This component does not render anything. It purely is used to initialize
 * braze on client side without causing any re-render
 *
 * @returns - This component renders nothing, thereby returns null.
 */
export function InitializeBraze() {
  const currentLocale = useCurrentLocale();
  const { data: braze } = useBrazeSdk();
  const authStore = useAuthStore();
  const session = authStore.useTracked.session();

  // Custom uuid for existing 2.0 users
  // For newly created users, custom uuid and id is same
  // After signup, custom:uuid is set in background thereby takes time and
  // comes up null just after signup
  const userId = session?.user?.['custom:uuid'] || session?.user?.id;

  useEffect(() => {
    if (braze) {
      if (userId) {
        braze.changeUser(userId);
      }
      if (!braze.isInitialized()) {
        braze.openSession();
      }
    }
  }, [braze, userId]);

  useEffect(() => {
    if (braze?.isInitialized() && currentLocale) {
      const brazeUser = braze.getUser();
      if (brazeUser) {
        brazeUser.setLanguage(currentLocale);
      }
    }
  }, [braze, currentLocale]);

  return null;
}
