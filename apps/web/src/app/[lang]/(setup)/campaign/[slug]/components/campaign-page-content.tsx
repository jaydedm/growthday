'use client';

import { usePurchaseProducts } from '../../../../../../api/purchase';
import { isMembershipProduct } from '@/api/purchase/utils';
import { Product } from '@/api/payments/types';
import { campaignStore } from '../store/campaign-store';
import {
  skipOnboarding,
  isFreeCampaign,
  getMarketingReferralCookie
} from '../utils';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { OfferingOrderBump } from './offerings/offering-order-bump';
import { CampaignOfferingStack, Offering } from '../api/types';
import { OfferingMain } from './offerings/offering-main';
import { useGetOfferingStack, useStreamingGetCampaign } from '../api/get';

export type CampaignPageContentProps = {
  slug: string;
};

export function CampaignPageContent({ slug }: CampaignPageContentProps) {
  const { data: campaign } = useStreamingGetCampaign(slug);
  const router = useRouter();
  const pathname = usePathname();

  const offeringStack = campaign?.offeringStack as CampaignOfferingStack;
  const mainOffering = offeringStack?.offering as Offering;
  const orderBump = offeringStack?.orderBump as Offering;
  const isFree = isFreeCampaign(mainOffering);
  const marketingData = getMarketingReferralCookie();
  const purchaseProducts = usePurchaseProducts({
    parent_id: 'Campaign Page',
    marketingData
  });
  const [isOrderBumpSelected, setIsOrderBumpSelected] = useState(false);

  // Lazy load upsells for speeding up upsells on next page
  useGetOfferingStack(slug);

  const handleFinish = () => {
    analytics.track('Campaign Flow Complete', {
      element_id: 'campaign-flow',
      type: 'FLOW',
      parent_id: 'Campaign Page',
      context: {
        offeringId: mainOffering?.id,
        offeringName: mainOffering?.readableTitle,
        hasUpsell: !!campaign?.offeringStack.upsell,
        hasOrderBump: !!orderBump,
        orderBumpSelected: isOrderBumpSelected,
        orderBumpId: orderBump?.id,
        nextStep: campaign?.offeringStack.upsell ? 'UPSELL' : 'HOME'
      }
    });
    if (campaign?.offeringStack.upsell) {
      router.replace(pathname + '/upsell');
    } else {
      router.replace('/');
    }
  };

  const handleAfterSubmit = async (offeringId: string, product: Product) => {
    if (campaign) {
      try {
        campaignStore.set.loading(true);
        const orderBumpProduct = orderBump?.products?.[0]?.product;

        await purchaseProducts(
          [
            { offeringId, product },
            ...(isOrderBumpSelected && orderBumpProduct
              ? [
                  {
                    offeringId,
                    product: orderBumpProduct
                  }
                ]
              : [])
          ],
          { campaignId: campaign.id, offeringStackId: campaign.offeringStackId }
        );

        if (isMembershipProduct(product)) {
          skipOnboarding();
        }

        handleFinish();
      } catch (e) {
        campaignStore.set.loading(false);
      }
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
