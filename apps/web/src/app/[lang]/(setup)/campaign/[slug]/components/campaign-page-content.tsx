'use client';

import { useFetchStripePrices } from '@/api/payments/client';
import { Offering } from '@/entitlements/types';
import { useCleanPathname } from '@/hooks/use-clean-pathname';
import useStableCallback from '@/hooks/use-stable-callback';
import { trackSignup } from '@/libs/firstpromoter';
import { safeJsonParse } from '@/utils/safe-json';
import compact from 'lodash-es/compact';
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
  campaignRedirectUrl,
  isTrialOffering
} from '../utils';
import { useRouter } from '@/hooks/use-router';
import { useEffect, useMemo, useState } from 'react';
import { CampaignOfferingStack } from '../api/types';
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
  const pathname = useCleanPathname();
  const user = authStore.useTracked.user();
  const isSignedIn = authStore.useTracked.isSignedIn();
  const { i18n } = useLingui();

  const offeringStack: CampaignOfferingStack | undefined =
    campaign?.offeringStack;
  const mainOffering: Offering | undefined = offeringStack?.offering;
  const orderBump: Offering | undefined = offeringStack?.orderBump;
  const isFree = isFreeOffering(mainOffering);
  const marketingData = getMarketingReferralCookie();
  const fetchStripePrices = useFetchStripePrices();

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
      campaign_data: safeJsonParse(marketingData) || {}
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
    analytics.track(
      'Campaign Flow Entry',
      {
        element_id: 'campaign-flow',
        type: 'FLOW',
        parent_id: analyticsParentId,
        offering_id: analyticsContext.offering_id,
        content_name: analyticsContext.offering_name,
        campaign_id: analyticsContext.campaign_id,
        email: analyticsContext.email,
        context: analyticsContext
      },
      analyticsContext.campaign_data
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (isFree) {
      setIsOptedIn();
    }
  }, [isFree, setIsOptedIn]);

  // Lazy load upsells for speeding up upsells on next page
  useGetOfferingStack(slug);

  const handleFinish = () => {
    analytics.track(
      'Campaign Flow Complete',
      {
        element_id: 'campaign-flow',
        type: 'FLOW',
        parent_id: analyticsParentId,
        offering_id: analyticsContext.offering_id,
        content_name: analyticsContext.offering_name,
        campaign_id: analyticsContext.campaign_id,
        email: analyticsContext.email,
        context: {
          ...analyticsContext,
          has_upsell: !!campaign?.offeringStack.upsell,
          has_order_bump: !!orderBump,
          order_bump_selected: isOrderBumpSelected,
          next_step: campaign?.offeringStack.upsell ? 'UPSELL' : 'HOME'
        }
      },
      analyticsContext.campaign_data
    );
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

  const postPurchaseEvent = useStableCallback(
    async (orderBumpProduct: Product | undefined) => {
      if (isOrderBumpSelected && orderBump && orderBumpProduct) {
        const stripeIds = compact([
          !isTrialOffering(orderBump) ? orderBumpProduct?.priceId : null
        ]);
        const stripePriceIdsMap = await fetchStripePrices(stripeIds);
        const revenue = orderBumpProduct?.priceId
          ? (stripePriceIdsMap[orderBumpProduct.priceId]?.amount ?? 0)
          : 0;
        analytics.track(
          'Order Bump Purchase',
          {
            element_id: 'campaign-flow',
            type: 'FLOW',
            parent_id: analyticsParentId,
            offering_id: orderBump.id,
            content_name: orderBump.readableTitle,
            campaign_id: analyticsContext.campaign_id,
            revenue: !isNaN(revenue) ? revenue / 100 : 0,
            email: analyticsContext.email,
            context: analyticsContext
          },
          analyticsContext.campaign_data
        );
      }
    }
  );

  const handleAfterSubmit = async (
    stripePaymentMethodId: string,
    product: Product
  ) => {
    if (campaign && mainOffering) {
      try {
        campaignStore.set.loading(true);
        const orderBumpProduct = orderBump?.products?.find(
          (offeringProduct) => offeringProduct.product
        )?.product;

        await purchaseProducts({
          offeringProducts: [
            { offering: mainOffering, product },
            ...(isOrderBumpSelected && orderBump && orderBumpProduct
              ? [
                  {
                    offering: orderBump,
                    product: orderBumpProduct
                  }
                ]
              : [])
          ],
          campaignId: campaign.id,
          offeringStackId: campaign.offeringStackId,
          paymentMethodId: stripePaymentMethodId
        });

        postPurchaseEvent(orderBumpProduct);

        const latestUser = authStore.get.user();

        if (latestUser) {
          trackSignup(latestUser.email, {
            analyticsContext,
            analyticsParentId,
            analyticsElementId: 'campaign-submit-button'
          });
        }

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
    analytics.track(
      'Click',
      {
        element_id: `${linkType}-link`,
        type: 'BUTTON',
        parent_id: analyticsParentId,
        offering_id: analyticsContext.offering_id,
        content_name: analyticsContext.offering_name,
        campaign_id: analyticsContext.campaign_id,
        email: analyticsContext.email,
        context: analyticsContext
      },
      analyticsContext.campaign_data
    );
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
      gap={{ xs: 1, sm: 2 }}
      maxWidth={560}
      marginX="auto"
      pb={4}
    >
      <Typography variant="h6" textAlign="center">
        {title}
      </Typography>
      <OfferingMain
        userEmail={userEmail}
        analyticsParentId={analyticsParentId}
        analyticsContext={analyticsContext}
        isOptedIn={isOptedIn}
        offering={mainOffering}
        isFree={isFree}
        formId={formId}
        afterSubmit={handleAfterSubmit}
        handleOptIn={setIsOptedIn}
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
