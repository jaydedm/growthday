import { getSubscriberInfoQuery } from '@/api/payments/get';
import { useGraphqlClient } from '@/libs/amplify/client';
import { authStore } from '@/stores/auth-store';
import { useQuery } from '@tanstack/react-query';
import { keys } from 'lodash-es';
import { useCallback, useMemo } from 'react';

export function useUserEntitlements() {
  const graphqlClient = useGraphqlClient();
  const owner = authStore.useTracked.userId() ?? '';
  const { data: subscriberInfo } = useQuery(
    getSubscriberInfoQuery(graphqlClient, owner)
  );

  const entitlementKeys = useMemo(
    () => keys(subscriberInfo?.entitlements),
    [subscriberInfo]
  );

  const hasEntitlement = useCallback(
    (...input: string[]): boolean => {
      return entitlementKeys.some((key) => input.includes(key));
    },
    [entitlementKeys]
  );

  return useMemo(
    () => ({
      hasEntitlement,
      subscriberInfo,
      entitlements: subscriberInfo?.entitlements ?? {}
    }),
    [hasEntitlement, subscriberInfo]
  );
}
