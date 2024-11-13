'use server';

import { getUserEntitlements } from '@/entitlements/api/get-server';
import { checkForEntitlements } from '@/entitlements/utils';

export async function getEntitlements(requiredEntitlements?: string[] | null) {
  const userEntitlements = await getUserEntitlements();

  const checkRequiredEntitlements = (requiredEntitlements?: string[] | null) =>
    checkForEntitlements(userEntitlements, requiredEntitlements);

  const isUltraUser = userEntitlements.some((entitlement) =>
    entitlement.includes('ULTRA')
  );

  const isCHPCUser = userEntitlements.some((entitlement) =>
    entitlement.includes('CHPC')
  );

  return {
    checkForEntitlements: checkRequiredEntitlements,
    userEntitlements,
    isUltraUser,
    isCHPCUser,
    isUltraOrCHPCUser: isUltraUser || isCHPCUser,
    ...checkRequiredEntitlements(requiredEntitlements)
  };
}
