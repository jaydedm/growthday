import { getSubscriberInfoQuery } from '@/api/payments/get';
import { useGraphqlClient } from '@/libs/amplify/client';
import { authStore } from '@/stores/auth-store';
import { useQuery } from '@tanstack/react-query';
import { keys } from 'lodash-es';
import { useCallback, useMemo } from 'react';
import { isUserDev } from '@/utils/acl';
import { userEntitlementsStore } from '@/stores/user-entitlements-store';

export function useUserEntitlements() {
  const graphqlClient = useGraphqlClient();
  const owner = authStore.useTracked.userId() ?? '';
  const user = authStore.useTracked.user();
  const isDev = isUserDev(user);
  const devEntitlements = userEntitlementsStore.use.entitlements();

  const { data: subscriberInfo } = useQuery(
    getSubscriberInfoQuery(graphqlClient, owner)
  );

  const data = useMemo(() => {
    if (!isDev) return subscriberInfo;
    return {...subscriberInfo, entitlements: devEntitlements};
  }, [
    subscriberInfo,
    devEntitlements,
    isDev
  ]);

  const entitlementKeys = useMemo(
    () => keys(data?.entitlements),
    [data]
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
      subscriberInfo: data,
      entitlements: data?.entitlements ?? {},
    }),
    [hasEntitlement, data]
  );
}
