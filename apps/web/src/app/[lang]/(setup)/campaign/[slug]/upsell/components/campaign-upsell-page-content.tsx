'use client';

import { useGetPaymentMethod } from '@/api/payments/client';
import { isMembershipProduct } from '@/api/purchase/utils';
import {
  campaignRedirectUrl,
  getMarketingReferralCookie,
  isFreeOffering
} from '@/app/[lang]/(setup)/campaign/[slug]/utils';
import { useStreamGetEntitlements } from '@/entitlements/api/get';
import useStableCallback from '@/hooks/use-stable-callback';
import { useAuthStore } from '@/stores/auth-store-provider';
import { coerceArray } from '@/utils/coerce-array';
import { safeJsonParse } from '@/utils/safe-json';
import dynamic from 'next/dynamic';
import { usePurchaseProducts } from '@/api/purchase';
import { PurchaseOfferingProduct } from '@/api/purchase/types';
import { Product } from '@/api/payments/types';
import { AlertDialog } from '@/components/alert-dialog';
import { Loading } from '@/components/loading';
import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import { bindDialog, usePopupState } from 'material-ui-popup-state/hooks';
import { Carousel } from '@/components/carousel';
import { useRouter } from '@/hooks/use-router';
import { MutableRefObject, useEffect, useMemo, useRef, useState } from 'react';
import { SwiperRef } from 'swiper/react';
import { OfferingUpsell } from '../../components/offerings/offering-upsell';
import { OfferingStackUpsell } from '../../api/types';
import { useStreamingGetOfferingStack } from '../../api/get';
import TaskAltIcon from '@mui/icons-material/TaskAlt';

const PaymentMethodUpdateDialog = dynamic(
  () =>
    import('@/components/payment-method/payment-method-update-dialog').then(
      (mod) => mod.PaymentMethodUpdateDialog
    ),
  { ssr: false }
);

export type CampaignPageContentProps = {
  slug: string;
};

const analyticsParentId = 'Upsell Page';

export function CampaignUpsellPageContent({ slug }: CampaignPageContentProps) {
  const authStore = useAuthStore();
  const router = useRouter();
  const popupState = usePopupState({ variant: 'dialog' });
  const { data: offeringStack } = useStreamingGetOfferingStack(slug);
  const { data: entitlements } = useStreamGetEntitlements();
  const paymentDialogState = usePopupState({
    variant: 'dialog'
  });
  const { data: paymentMethod, isLoading: isLoadingPaymentMethod } =
    useGetPaymentMethod();

  const paymentMethodId = paymentMethod?.id;

  const offeringStackUpsell = offeringStack?.upsell;

  const user = authStore.useTracked.user();
  const marketingData = getMarketingReferralCookie();
  const swiperRef = useRef<SwiperRef>(null) as MutableRefObject<SwiperRef>;
  const [initialSlide, setInitialSlide] = useState(1);
  const [upsellsList, setUpsellsList] = useState<OfferingStackUpsell[]>([]);
  const selectedOfferingProductsRef = useRef<Array<PurchaseOfferingProduct>>(
    []
  );
  const [orderProcessed, setOrderProcessed] = useState(false);

  const userEmail = user?.email;

  const analyticsContext: Record<string, any> = useMemo(() => {
    const offering = offeringStackUpsell?.offering;
    return {
      email: userEmail,
      campaign_id: slug,
      offering_stack_id: offeringStack?.id,
      offering_id: offering?.id,
      offering_name: offering?.readableTitle,
      offering_type: isFreeOffering(offering) ? 'FREE' : 'PAID',
      products:
        offering?.products?.items
          ?.filter((item) => item.product)
          ?.map((item) => ({
            price_id: item.product.priceId,
            name: item.product.name,
            description: item.product.description,
            product_namespace: item.product.productNamespace,
            is_membership: isMembershipProduct(item.product)
          })) ?? [],
      campaign_data: safeJsonParse(marketingData)
    };
  }, [
    userEmail,
    marketingData,
    offeringStack?.id,
    offeringStackUpsell?.offering,
    slug
  ]);

  const purchaseProducts = usePurchaseProducts({
    analyticsParentId,
    analyticsContext,
    marketingData
  });

  const findNextUpsell = useStableCallback(
    (
      upsell: OfferingStackUpsell | null | undefined
    ): OfferingStackUpsell | null | undefined => {
      if (!upsell) return null;

      const isEntitled = upsell.offering.products.items.some(
        (offeringProduct) => {
          const productEntitlements = coerceArray(
            offeringProduct.product.entitlements ?? []
          );
          return productEntitlements.some((ent) =>
            entitlements.includes(ent.identifier)
          );
        }
      );

      if (isEntitled) {
        return findNextUpsell(upsell.upsellYes);
      }

      return upsell;
    }
  );

  useEffect(() => {
    if (offeringStackUpsell) {
      analytics.track('Element Visible', {
        element_id: 'upsell-flow',
        type: 'CAROUSEL',
        parent_id: analyticsParentId,
        context: analyticsContext
      });
    }
  }, [analyticsContext, offeringStackUpsell, upsellsList]);

  const nextSlide = () => {
    window.scrollTo(0, 0);
    setTimeout(() => {
      swiperRef.current.swiper.slideNext();
    });
  };

  const handleSubmit = useStableCallback(
    async (newPaymentMethodId?: string) => {
      const stripePaymentMethodId = newPaymentMethodId || paymentMethodId;
      if (selectedOfferingProductsRef.current.length && offeringStack) {
        if (!stripePaymentMethodId) {
          analytics.track('Click', {
            element_id: 'add-payment-method-button',
            type: 'BUTTON',
            parent_id: analyticsParentId,
            context: analyticsContext
          });
          paymentDialogState.open();
          return;
        }

        try {
          analytics.track('Click', {
            element_id: 'upsell-purchase-button',
            type: 'BUTTON',
            parent_id: analyticsParentId,
            context: {
              ...analyticsContext,
              selected_products:
                selectedOfferingProductsRef.current
                  ?.filter((item) => item.product)
                  ?.map((item) => ({
                    offering_id: item.offeringId,
                    price_id: item.product.priceId,
                    name: item.product.name,
                    description: item.product.description,
                    product_namespace: item.product.productNamespace,
                    is_membership: isMembershipProduct(item.product)
                  })) ?? []
            }
          });
          popupState.open();
          await purchaseProducts({
            offeringProducts: selectedOfferingProductsRef.current,
            campaignId: slug,
            offeringStackId: offeringStack.id,
            paymentMethodId: stripePaymentMethodId
          });
          setOrderProcessed(true);
        } catch (e) {
          popupState.close();
          return;
        }
      }

      analytics.track(
        'Upsell Flow Complete',
        {
          element_id: 'upsell-flow',
          type: 'FLOW',
          parent_id: analyticsParentId,
          content_name: analyticsContext?.offering_name,
          context: {
            ...analyticsContext,
            selected_products:
              selectedOfferingProductsRef.current
                ?.filter((item) => item.product)
                ?.map((item) => ({
                  offering_id: item.offeringId,
                  price_id: item.product.priceId,
                  name: item.product.name,
                  description: item.product.description,
                  product_namespace: item.product.productNamespace,
                  is_membership: isMembershipProduct(item.product)
                })) ?? []
          }
        },
        analyticsContext?.campaign_data
      );

      const redirectUrl = campaignRedirectUrl(
        authStore.get.user(),
        offeringStack?.offering?.redirectUrl
      );
      router.replace(redirectUrl);
    }
  );

  const handleNext = (
    upsell: OfferingStackUpsell,
    offeringId: string,
    selectedProduct?: Product
  ) => {
    const nextUpsell = findNextUpsell(
      selectedProduct ? upsell.upsellYes : upsell.upsellNo
    );

    analytics.track('Click', {
      element_id: `upsell-response-${selectedProduct ? 'accept' : 'decline'}`,
      type: 'BUTTON',
      parent_id: analyticsParentId,
      context: {
        ...analyticsContext,
        offering_id: upsell.offering.id,
        offering_name: upsell.offering.readableTitle,
        offering_type: isFreeOffering(upsell.offering) ? 'FREE' : 'PAID',
        response: selectedProduct ? 'ACCEPTED' : 'DECLINED',
        selected_product_name: selectedProduct?.name ?? '',
        selected_product_description: selectedProduct?.description ?? '',
        selected_product_namespace: selectedProduct?.productNamespace ?? '',
        selected_product_price_id: selectedProduct?.priceId ?? '',
        selected_product_is_membership: isMembershipProduct(selectedProduct),
        upsell_index: upsellsList.length,
        has_next_upsell: !!nextUpsell
      }
    });

    if (offeringId && selectedProduct) {
      selectedOfferingProductsRef.current = [
        ...selectedOfferingProductsRef.current,
        { offeringId, product: selectedProduct }
      ];
    } else if (offeringId) {
      selectedOfferingProductsRef.current =
        selectedOfferingProductsRef.current.filter(
          (offeringProduct) => offeringProduct.offeringId !== offeringId
        );
    }

    if (nextUpsell) {
      setUpsellsList((list) => [...list, nextUpsell]);
      nextSlide();
    } else {
      void handleSubmit();
    }
  };

  useEffect(() => {
    if (offeringStackUpsell) {
      selectedOfferingProductsRef.current = [];
      const nextUpsell = findNextUpsell(offeringStackUpsell);
      if (nextUpsell) {
        setUpsellsList([nextUpsell]);
        setInitialSlide(1);
      } else {
        void handleSubmit();
      }
    }
  }, [findNextUpsell, handleSubmit, offeringStackUpsell]);

  return (
    <>
      {paymentDialogState.isOpen && (
        <PaymentMethodUpdateDialog
          onComplete={handleSubmit}
          skipAddUpdateInBackend
          analyticsParentId={analyticsParentId}
          analyticsContext={analyticsContext}
          {...bindDialog(paymentDialogState)}
        />
      )}
      {popupState.isOpen && (
        <AlertDialog
          {...bindDialog(popupState)}
          hideActions
          title={
            <Box textAlign="center" sx={{ mt: 2 }}>
              {orderProcessed ? (
                <TaskAltIcon color="success" fontSize="large" />
              ) : (
                <Loading />
              )}
            </Box>
          }
          description={
            <Box textAlign="center">
              {orderProcessed ? (
                <Trans id="campaign.orderProcessed">
                  Order processed successfully!
                  <br />
                  Redirecting...
                </Trans>
              ) : (
                <Trans id="campaign.orderProcessing">
                  Processing your order...
                </Trans>
              )}
            </Box>
          }
        />
      )}
      <Carousel
        autoHeight
        slidesPerViewPerBreakpoint={1}
        swiperRef={swiperRef}
        hideNavigation
        initialSlide={initialSlide}
        onInit={(swiper) => {
          const offering = upsellsList[swiper.activeIndex]?.offering;
          if (offering) {
            analytics.track('Element Visible', {
              element_id: 'upsell-slide',
              type: 'CAROUSEL',
              parent_id: analyticsParentId,
              context: {
                ...analyticsContext,
                slide_index: swiper.activeIndex,
                offering_id: offering.id,
                offering_name: offering.readableTitle,
                offering_type: isFreeOffering(offering) ? 'FREE' : 'PAID'
              }
            });
          }
        }}
        onSlideChange={(swiper) => {
          setInitialSlide(swiper.activeIndex + 1);
          const offering = upsellsList[swiper.activeIndex]?.offering;
          if (offering) {
            analytics.track('Element Visible', {
              element_id: 'upsell-slide',
              type: 'CAROUSEL',
              parent_id: analyticsParentId,
              context: {
                ...analyticsContext,
                slide_index: swiper.activeIndex,
                offering_id: offering.id,
                offering_name: offering.readableTitle,
                offering_type: isFreeOffering(offering) ? 'FREE' : 'PAID'
              }
            });
          }
        }}
      >
        {upsellsList.map((upsell, index) => (
          <OfferingUpsell
            disabled={isLoadingPaymentMethod}
            key={index}
            analyticsParentId={analyticsParentId}
            analyticsContext={analyticsContext}
            offering={upsell.offering}
            onNext={(offeringId, selectedProduct) =>
              handleNext(upsell, offeringId, selectedProduct)
            }
          />
        ))}
      </Carousel>
    </>
  );
}
