import { createStore } from 'zustand-x';
import { RevenueCatEntitlement } from '@/api/payments/types';

type UserEntitlementsStore = {
  entitlements: Record<string, RevenueCatEntitlement> | {};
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
