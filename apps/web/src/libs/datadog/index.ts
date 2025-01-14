'use client';

import { useGetSubscriberInfo } from '@/entitlements/api/get';
import { useDatadogRumSdk } from './use-datadog-rum-sdk';
import { useAuthStore } from '@/stores/auth-store-provider';
import { useEffect } from 'react';

export function InitializeDataDog() {
  const { data: datadogRum } = useDatadogRumSdk();
  const authStore = useAuthStore();
  const user = authStore.useTracked.user();
  const { data: subscriberInfo } = useGetSubscriberInfo();

  useEffect(() => {
    if (datadogRum && user) {
      // Custom uuid for existing 2.0 users
      // For newly created users, custom uuid and id is same
      // After signup, custom:uuid is set in background thereby takes time and
      // comes up null just after signup
      const userId = user?.['custom:uuid'] || user?.id;

      datadogRum.setUser({
        id: userId,
        name:
          user.name ||
          `${user.given_name ?? ''} ${user.family_name ?? ''}`.trim(),
        email: user.email,
        entitlements: subscriberInfo?.entitlements,
        subscriptions: subscriberInfo?.subscriptions
      });
    }
  }, [datadogRum, subscriberInfo, user]);

  // Render nothing - this component is only included so that the init code
  // above will run client-side
  return null;
}
