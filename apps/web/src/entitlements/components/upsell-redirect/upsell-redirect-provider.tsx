'use client';

import dynamic from 'next/dynamic';

const UpsellRedirectDialog = dynamic(
  () => import('./upsell-redirect-dialog').then((mod) => mod.UpsellRedirectDialog),
  { ssr: false }
);

export function UpsellRedirectProvider() {
  return <UpsellRedirectDialog />;
};
