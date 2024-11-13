import { createStore } from 'zustand-x';

type EntitlementStore = {
  // Dev only store values
  devEntitlements: string[];
  devOverride: boolean;

  // User store values
  upsellOfferingModalId: string;
};

export const entitlementsStore = createStore('entitlements')<EntitlementStore>({
  devEntitlements: [],
  devOverride: false,
  upsellOfferingModalId: ''
}).extendActions((set) => ({
  resetState: () => {
    set.devOverride(false);
    set.devEntitlements([]);
  }
}));
