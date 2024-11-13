'use client';

import { entitlementsStore } from '@/entitlements/store/entitlement-store';
import dynamic from 'next/dynamic';

const UpsellModal = dynamic(
  () => import('./upsell-modal').then((mod) => mod.UpsellModal),
  { ssr: false }
);

export function UpsellProvider() {
  const upsellOfferingModalId =
    entitlementsStore.useTracked.upsellOfferingModalId();

  return (
    !!upsellOfferingModalId && (
      <UpsellModal
        open
        onClose={() => entitlementsStore.set.upsellOfferingModalId('')}
        offeringId={upsellOfferingModalId}
      />
    )
  );
}
