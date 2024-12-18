'use client';

import urlJoin from 'proper-url-join';
import { OfferingMain } from './offerings/offering-main';
import { OfferingOrderBump } from './offerings/offering-order-bump';
import { authStore } from '@/stores/auth-store';
import { Trans } from '@lingui/macro';
import { useLingui } from '@lingui/react';
import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';
import { useBoolean } from 'usehooks-ts';
import { usePurchaseProducts } from '@/api/purchase';
import { isMembershipProduct } from '@/api/purchase/utils';
import { Product } from '@/api/payments/types';
import { campaignStore } from '../store/campaign-store';
import {
  skipOnboarding,
  isFreeOffering,
  getMarketingReferralCookie
} from '../utils';
import { useRouter } from '@/hooks/use-router';
import { usePathname } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { CampaignOfferingStack, Offering } from '../api/types';
import { useGetOfferingStack, useStreamingGetCampaign } from '../api/get';

export type CampaignPageContentProps = {
  slug: string;
};

const formId = 'campaign-form';
const analyticsParentId = 'Campaign Page';

export function CampaignPageContent({ slug }: CampaignPageContentProps) {
  const { data: campaign } = useStreamingGetCampaign(slug);
  const router = useRouter();
  const pathname = usePathname();
  const isSignedIn = authStore.useTracked.isSignedIn();
  const { i18n } = useLingui();

  const offeringStack = campaign?.offeringStack as CampaignOfferingStack;
  const mainOffering = offeringStack?.offering as Offering;
  const orderBump = offeringStack?.orderBump as Offering;
  const isFree = isFreeOffering(mainOffering);
  const marketingData = getMarketingReferralCookie();

  const analyticsContext: Record<string, any> = useMemo(
    () => ({
      campaignId: campaign?.id,
      offeringStackId: campaign?.offeringStackId,
      offeringId: mainOffering?.id,
      offeringName: mainOffering?.readableTitle,
      offeringType: isFree ? 'FREE' : 'PAID',
      products:
        mainOffering?.products
          ?.filter((item) => item.product)
          ?.map((item) => ({
            priceId: item.product.priceId,
            name: item.product.name,
            description: item.product.description,
            productNamespace: item.product.productNamespace,
            isMembership: isMembershipProduct(item.product)
          })) ?? [],
      orderBumpId: orderBump?.id,
      campaign_data: marketingData
    }),
    [
      campaign?.id,
      campaign?.offeringStackId,
      isFree,
      mainOffering?.id,
      mainOffering?.products,
      mainOffering?.readableTitle,
      marketingData,
      orderBump?.id
    ]
  );

  const purchaseProducts = usePurchaseProducts({
    analyticsParentId,
    analyticsContext,
    marketingData
  });
  const [isOrderBumpSelected, setIsOrderBumpSelected] = useState(false);

  const { value: isOptedIn, setTrue: setIsOptedIn } = useBoolean(
    isFree || isSignedIn
  );

  useEffect(() => {
    if (isFree) {
      setIsOptedIn();
    }
  }, [isFree, setIsOptedIn]);

  // Lazy load upsells for speeding up upsells on next page
  useGetOfferingStack(slug);

  const handleFinish = () => {
    analytics.track('Campaign Flow Complete', {
      element_id: 'campaign-flow',
      type: 'FLOW',
      parent_id: analyticsParentId,
      context: {
        ...analyticsContext,
        hasUpsell: !!campaign?.offeringStack.upsell,
        hasOrderBump: !!orderBump,
        orderBumpSelected: isOrderBumpSelected,
        nextStep: campaign?.offeringStack.upsell ? 'UPSELL' : 'HOME'
      }
    });
    if (campaign?.offeringStack.upsell) {
      router.replace(pathname + '/upsell');
    } else {
      const user = authStore.get.user();
      const isProfileComplete = user?.['custom:profile_completed'] === 'true';

      const offeringRedirectUrl = mainOffering?.redirectUrl
        ? urlJoin(mainOffering?.redirectUrl, { query: { join: 'true' } })
        : '';

      const redirectUrl =
        offeringRedirectUrl || (isProfileComplete ? '/' : '/profile/complete');

      router.replace(redirectUrl);
    }
  };

  const handleAfterSubmit = async (
    stripePaymentMethodId: string | undefined,
    offeringId: string,
    product: Product
  ) => {
    if (campaign) {
      try {
        campaignStore.set.loading(true);
        const orderBumpProduct = orderBump?.products?.find(
          (offeringProduct) => offeringProduct.product
        )?.product;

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
          {
            campaignId: campaign.id,
            offeringStackId: campaign.offeringStackId
          },
          stripePaymentMethodId
        );

        if (!isMembershipProduct(product)) {
          skipOnboarding();
        }

        handleFinish();
      } catch (e) {
        campaignStore.set.loading(false);
      }
    }
  };

  const handleLinkClick = (linkType: 'terms' | 'privacy') => {
    analytics.track('Click', {
      element_id: `${linkType}-link`,
      type: 'BUTTON',
      parent_id: analyticsParentId,
      context: analyticsContext
    });
  };

  if (!mainOffering) {
    // TODO: 404 page
    return null;
  }

  const title = !isOptedIn ? (
    <Trans id="campaign.offering.whatsYourEmail">What&apos;s your email?</Trans>
  ) : isFree ? (
    <Trans id="campaign.offering.freeAccess">Get Free Access</Trans>
  ) : (
    <Trans id="campaign.offering.confirmOrder">Confirm your order</Trans>
  );

  return (
    <Box
      display="flex"
      flexDirection="column"
      gap={{ xs: 1.5, sm: 2, md: 3 }}
      maxWidth={560}
      marginX="auto"
      pb={4}
    >
      <Typography variant="h6" textAlign="center">
        {title}
      </Typography>
      <OfferingMain
        analyticsParentId={analyticsParentId}
        analyticsContext={analyticsContext}
        isOptedIn={isOptedIn}
        offering={mainOffering}
        isFree={isFree}
        formId={formId}
        afterSubmit={handleAfterSubmit}
        setIsOptedIn={setIsOptedIn}
      >
        {orderBump && (
          <OfferingOrderBump
            analyticsParentId={analyticsParentId}
            analyticsContext={analyticsContext}
            offering={orderBump}
            onSelect={setIsOrderBumpSelected}
          />
        )}
      </OfferingMain>
      <Typography textAlign="center" color="text.secondary" variant="caption">
        <Trans id="campaign.spam-warning">
          You&apos;re one step away from extraordinary growth in your life.
          Unsubscribe anytime. By registering, you agree to our{' '}
          <Link
            target="_blank"
            href="https://www.growthday.com/terms"
            aria-label={i18n.t('campaign.aria.terms-of-use')}
            onClick={() => handleLinkClick('terms')}
          >
            terms of use
          </Link>{' '}
          and{' '}
          <Link
            target="_blank"
            href="https://www.growthday.com/privacy"
            aria-label={i18n.t('campaign.aria.privacy-policy')}
            onClick={() => handleLinkClick('privacy')}
          >
            privacy policy
          </Link>
          .
        </Trans>
      </Typography>
    </Box>
  );
}
