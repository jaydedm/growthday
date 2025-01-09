'use client';

import useStableCallback from '@/hooks/use-stable-callback';
import { OfferingMain } from './offerings/offering-main';
import { OfferingOrderBump } from './offerings/offering-order-bump';
import { useAuthStore } from '@/stores/auth-store-provider';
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
  getMarketingReferralCookie,
  campaignRedirectUrl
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
  const authStore = useAuthStore();
  const { data: campaign } = useStreamingGetCampaign(slug);
  const router = useRouter();
  const pathname = usePathname();
  const user = authStore.useTracked.user();
  const isSignedIn = authStore.useTracked.isSignedIn();
  const { i18n } = useLingui();

  const offeringStack = campaign?.offeringStack as CampaignOfferingStack;
  const mainOffering = offeringStack?.offering as Offering;
  const orderBump = offeringStack?.orderBump as Offering;
  const isFree = isFreeOffering(mainOffering);
  const marketingData = getMarketingReferralCookie();

  const userEmail = user?.email;

  const analyticsContext: Record<string, any> = useMemo(
    () => ({
      ...(userEmail ? { email: userEmail } : {}),
      campaign_id: campaign?.id,
      offering_stack_id: campaign?.offeringStackId,
      offering_id: mainOffering?.id,
      offering_name: mainOffering?.readableTitle,
      offering_type: isFree ? 'FREE' : 'PAID',
      products:
        mainOffering?.products
          ?.filter((item) => item.product)
          ?.map((item) => ({
            price_id: item.product.priceId,
            name: item.product.name,
            description: item.product.description,
            product_namespace: item.product.productNamespace,
            is_membership: isMembershipProduct(item.product)
          })) ?? [],
      order_bump_id: orderBump?.id,
      campaign_data: marketingData
    }),
    [
      userEmail,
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

  const trackFlowStartEvent = useStableCallback((email?: string) => {
    if (userEmail) {
      analytics.track('Campaign Flow Start', {
        element_id: 'campaign-flow',
        type: 'FLOW',
        parent_id: analyticsParentId,
        context: {
          ...analyticsContext,
          ...(email ? { email } : {})
        }
      });
    }
  });

  useEffect(() => {
    trackFlowStartEvent();
  }, [trackFlowStartEvent, userEmail]);

  const handleFinish = () => {
    analytics.track('Campaign Flow Complete', {
      element_id: 'campaign-flow',
      type: 'FLOW',
      parent_id: analyticsParentId,
      context: {
        ...analyticsContext,
        has_upsell: !!campaign?.offeringStack.upsell,
        has_order_bump: !!orderBump,
        order_bump_selected: isOrderBumpSelected,
        next_step: campaign?.offeringStack.upsell ? 'UPSELL' : 'HOME'
      }
    });
    if (campaign?.offeringStack.upsell) {
      router.replace(pathname + '/upsell');
    } else {
      const redirectUrl = campaignRedirectUrl(
        authStore.get.user(),
        mainOffering?.redirectUrl
      );
      router.replace(redirectUrl);
    }
  };

  const handleAfterSubmit = async (
    stripePaymentMethodId: string,
    offeringId: string,
    product: Product
  ) => {
    if (campaign) {
      try {
        campaignStore.set.loading(true);
        const orderBumpProduct = orderBump?.products?.find(
          (offeringProduct) => offeringProduct.product
        )?.product;

        await purchaseProducts({
          offeringProducts: [
            { offeringId, product },
            ...(isOrderBumpSelected && orderBump && orderBumpProduct
              ? [
                  {
                    offeringId: orderBump.id,
                    product: orderBumpProduct
                  }
                ]
              : [])
          ],
          campaignId: campaign.id,
          offeringStackId: campaign.offeringStackId,
          paymentMethodId: stripePaymentMethodId
        });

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
        setIsOptedIn={(email) => {
          trackFlowStartEvent(email);
          setIsOptedIn();
        }}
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
