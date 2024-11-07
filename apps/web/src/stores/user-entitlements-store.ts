import { createStore } from 'zustand-x';
import { RevenueCatEntitlement } from '@/api/payments/types';
import { UserEntitlement } from '@/types';

type UserEntitlementsStore = {
  entitlements: Record<UserEntitlement, RevenueCatEntitlement> | {};
};

/**
 * A local state store for user entitlements.
 */
export const userEntitlementsStore = createStore('userEntitlements')<UserEntitlementsStore>({
  entitlements: {}
}).extendActions((set, get) => ({
  resetState: () => {
    set.entitlements({});
  }
}));
