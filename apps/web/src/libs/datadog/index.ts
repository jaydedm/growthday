'use client';

import { useGetSubscriberInfo } from '@/entitlements/api/get';
import { useCleanPathname } from '@/hooks/use-clean-pathname';
import { useAuthStore } from '@/stores/auth-store-provider';
import { kebabCase, trim } from 'lodash-es';
import capitalize from 'lodash-es/capitalize';
import { useEffect } from 'react';
import { useDatadogRumSdk } from './use-datadog-rum-sdk';

export function normalizePathForDatadog(pathname: string) {
  if (!pathname) return 'home';

  // Remove leading/trailing slashes and spaces
  let normalized = trim(pathname, '/ ');

  // Convert to kebab case for consistency
  normalized = kebabCase(normalized);

  // Handle root path
  if (!normalized) return 'home';

  return normalized;
}

export function InitializeDataDog() {
  const { data: datadogRum } = useDatadogRumSdk();
  const pathname = useCleanPathname();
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

  useEffect(() => {
    if (datadogRum) {
      const viewName = normalizePathForDatadog(pathname);
      datadogRum.startView({ name: viewName });
    }
  }, [pathname, datadogRum]);

  // Render nothing - this component is only included so that the init code
  // above will run client-side
  return null;
}
