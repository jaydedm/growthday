import { createStore } from 'zustand-x';
import { EntityItem } from '@/api/entities/types';

type EntitlementStore = {
  // Dev only store values
  devEntitlements: string[];
  devOverride: boolean;
  entity: EntityItem | null;

  // User store values
  upsellOfferingModalId: string;
};

export const entitlementsStore = createStore('entitlements')<EntitlementStore>({
  devEntitlements: [],
  devOverride: false,
  entity: null,
  upsellOfferingModalId: ''
}).extendActions((set) => ({
  resetState: () => {
    set.devOverride(false);
    set.devEntitlements([]);
    set.entity(null);
  }
}));
