'use client';

import { checkForEntitlements } from '@/entitlements/utils';
import { useCallback, useMemo } from 'react';
import { useGetEntitlements } from '../api/get';
import { useDevEntitlements } from '../devtools/use-dev-entitlements';

export function useEntitlements(requiredEntitlements?: string[] | null) {
  const { data: apiUserEntitlements = [], isLoading } = useGetEntitlements();
  const { isDev, devUserEntitlements } = useDevEntitlements();

  const userEntitlements = useMemo(
    () => (isDev ? devUserEntitlements : apiUserEntitlements),
    [apiUserEntitlements, devUserEntitlements, isDev]
  );

  const checkRequiredEntitlements = useCallback(
    (requiredEntitlements?: string[] | null) =>
      checkForEntitlements(userEntitlements, requiredEntitlements),
    [userEntitlements]
  );

  const isUltraUser = useMemo(
    () => userEntitlements.some((entitlement) => entitlement.includes('ULTRA')),
    [userEntitlements]
  );

  const isCHPCUser = useMemo(
    () => userEntitlements.some((entitlement) => entitlement.includes('CHPC')),
    [userEntitlements]
  );

  return useMemo(
    () => ({
      checkForEntitlements: checkRequiredEntitlements,
      userEntitlements,
      isUltraUser,
      isCHPCUser,
      isUltraOrCHPCUser: isUltraUser || isCHPCUser,
      ...checkRequiredEntitlements(requiredEntitlements),
      isLoading
    }),
    [
      checkRequiredEntitlements,
      userEntitlements,
      requiredEntitlements,
      isUltraUser,
      isCHPCUser,
      isLoading
    ]
  );
}
