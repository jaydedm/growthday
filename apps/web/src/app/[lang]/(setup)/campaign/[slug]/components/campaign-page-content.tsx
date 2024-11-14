'use client';

import {
  usePurchaseProducts,
  isMembershipProduct
} from '@/api/payments/purchase';
import { Product } from '@/api/payments/types';
import { snackbarStore } from '@/stores/snackbar-store';
import { useLingui } from '@lingui/react';
import { campaignStore } from '../store/campaign-store';
import { skipOnboarding, isFreeCampaign } from '../utils';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { OfferingOrderBump } from './offerings/offering-order-bump';
import { Offering, OfferingStack } from '../api/types';
import { OfferingMain } from './offerings/offering-main';
import { useGetOfferingStackUpsell, useStreamingGetCampaign } from '../api/get';

export type CampaignPageContentProps = {
  slug: string;
};

export function CampaignPageContent({ slug }: CampaignPageContentProps) {
  const { data: campaign } = useStreamingGetCampaign(slug);
  const router = useRouter();
  const pathname = usePathname();
  const { i18n } = useLingui();

  const offeringStack = campaign?.offeringStack as OfferingStack;
  const mainOffering = offeringStack?.offering as Offering;
  const orderBump = offeringStack?.orderBump as Offering;
  const isFree = isFreeCampaign(mainOffering);
  const purchaseProducts = usePurchaseProducts();
  const [isOrderBumpSelected, setIsOrderBumpSelected] = useState(false);

  // Lazy load upsells for speeding up upsells on next page
  useGetOfferingStackUpsell(slug);

  const handleFinish = () => {
    if (campaign?.offeringStack.upsell) {
      router.replace(pathname + '/upsell');
    } else {
      router.replace('/');
    }
  };

  const handleAfterSubmit = async (offeringId: string, product: Product) => {
    try {
      campaignStore.set.loading(true);
      const orderBumpProduct = orderBump?.products?.[0]?.product;

      await purchaseProducts([
        { offeringId, product },
        ...(isOrderBumpSelected && orderBumpProduct
          ? [
              {
                offeringId,
                product: orderBumpProduct
              }
            ]
          : [])
      ]);

      if (isMembershipProduct(product)) {
        skipOnboarding();
      }

      handleFinish();
    } catch (e) {
      snackbarStore.set.create('error', i18n.t('error.something-went-wrong'));
      campaignStore.set.loading(false);
    }
  };

  if (!mainOffering) {
    // TODO: 404 page
    return null;
  }

  return (
    <OfferingMain
      afterSubmit={handleAfterSubmit}
      isFree={isFree}
      offering={mainOffering}
    >
      {orderBump && (
        <OfferingOrderBump
          offering={orderBump}
          onSelect={setIsOrderBumpSelected}
        />
      )}
    </OfferingMain>
  );
}
