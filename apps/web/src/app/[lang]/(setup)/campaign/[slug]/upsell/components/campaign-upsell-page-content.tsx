'use client';

import { isMembershipProduct } from '@/api/purchase/utils';
import { getMarketingReferralCookie } from '@/app/[lang]/(setup)/campaign/[slug]/utils';
import { usePurchaseProducts } from '../../../../../../../api/purchase';
import { PurchaseOfferingProduct } from '@/api/purchase/types';
import { Product } from '@/api/payments/types';
import { AlertDialog } from '@/components/alert-dialog';
import { Loading } from '@/components/loading';
import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import { bindDialog, usePopupState } from 'material-ui-popup-state/hooks';
import { Carousel } from '@/components/carousel';
import { useRouter } from 'next/navigation';
import { MutableRefObject, useEffect, useRef, useState } from 'react';
import { SwiperRef } from 'swiper/react';
import { OfferingUpsell } from '../../components/offerings/offering-upsell';
import { OfferingStackUpsell } from '../../api/types';
import { useStreamingGetOfferingStack } from '../../api/get';
import TaskAltIcon from '@mui/icons-material/TaskAlt';

export type CampaignPageContentProps = {
  slug: string;
};

export function CampaignUpsellPageContent({ slug }: CampaignPageContentProps) {
  const router = useRouter();
  const popupState = usePopupState({ variant: 'dialog' });

  const { data: offeringStack } = useStreamingGetOfferingStack(slug);

  const offeringStackUpsell = offeringStack?.upsell;

  const marketingData = getMarketingReferralCookie();
  const purchaseProducts = usePurchaseProducts({
    parent_id: 'Upsell Page',
    marketingData
  });

  const swiperRef = useRef<SwiperRef>(null) as MutableRefObject<SwiperRef>;
  const [initialSlide, setInitialSlide] = useState(1);
  const [upsellsList, setUpsellsList] = useState<OfferingStackUpsell[]>([]);
  const selectedOfferingProductsRef = useRef<Array<PurchaseOfferingProduct>>(
    []
  );
  const [orderProcessed, setOrderProcessed] = useState(false);

  useEffect(() => {
    if (offeringStackUpsell) {
      analytics.track('Element Visible', {
        element_id: 'upsell-flow',
        type: 'CAROUSEL',
        parent_id: 'Upsell Page',
        context: {
          offeringId: offeringStackUpsell.offering.id,
          offeringName: offeringStackUpsell.offering.readableTitle,
          totalUpsells: upsellsList.length,
          upsellChain: upsellsList.map((upsell) => ({
            id: upsell.offering.id,
            name: upsell.offering.readableTitle
          }))
        }
      });
    }
  }, [offeringStackUpsell, upsellsList]);

  useEffect(() => {
    if (offeringStackUpsell) {
      selectedOfferingProductsRef.current = [];
      setUpsellsList([offeringStackUpsell]);
      setInitialSlide(1);
    }
  }, [offeringStackUpsell]);

  const nextSlide = () => {
    window.scrollTo(0, 0);
    setTimeout(() => {
      swiperRef.current.swiper.slideNext();
    });
  };

  const handleSubmit = async () => {
    if (selectedOfferingProductsRef.current.length && offeringStack) {
      try {
        analytics.track('Click', {
          element_id: 'upsell-purchase-button',
          type: 'BUTTON',
          parent_id: 'Upsell Page',
          context: {
            selectedProducts: selectedOfferingProductsRef.current.map(
              (item) => ({
                offeringId: item.offeringId,
                productId: item.product?.id ?? '',
                productName: item.product?.name ?? '',
                priceId: item.product?.priceId ?? '',
                isMembership: isMembershipProduct(item.product)
              })
            )
          }
        });
        popupState.open();
        await purchaseProducts(selectedOfferingProductsRef.current, {
          campaignId: slug,
          offeringStackId: offeringStack.id
        });
        analytics.track('Upsell Flow Complete', {
          element_id: 'upsell-flow',
          type: 'FLOW',
          parent_id: 'Upsell Page',
          context: {
            selectedProducts: selectedOfferingProductsRef.current.map(
              (item) => ({
                offeringId: item.offeringId,
                productId: item.product?.id ?? '',
                productName: item.product?.name ?? '',
                priceId: item.product?.priceId ?? '',
                isMembership: isMembershipProduct(item.product)
              })
            ),
            campaignId: slug,
            offeringStackId: offeringStack?.id,
            campaign_data: {
              ...marketingData,
              campaignId: slug,
              offeringStackId: offeringStack?.id
            }
          }
        });
        setOrderProcessed(true);
      } catch (e) {
        popupState.close();
        return;
      }
    }
    router.replace('/');
  };

  const handleNext = (
    upsell: OfferingStackUpsell,
    offeringId?: string,
    selectedProduct?: Product
  ) => {
    analytics.track('Click', {
      element_id: `upsell-response-${selectedProduct ? 'accept' : 'decline'}`,
      type: 'BUTTON',
      parent_id: 'Upsell Page',
      context: {
        offeringId: upsell.offering.id,
        offeringName: upsell.offering.readableTitle,
        response: selectedProduct ? 'ACCEPTED' : 'DECLINED',
        selectedProductId: selectedProduct?.id ?? '',
        selectedProductName: selectedProduct?.name ?? '',
        selectedPriceId: selectedProduct?.priceId ?? '',
        selectedProductIsMembership: isMembershipProduct(selectedProduct),
        upsellIndex: upsellsList.length,
        hasNextUpsell: !!(selectedProduct ? upsell.upsellYes : upsell.upsellNo)
      }
    });

    if (offeringId && selectedProduct) {
      selectedOfferingProductsRef.current = [
        ...selectedOfferingProductsRef.current,
        { offeringId, product: selectedProduct }
      ];
    }

    const nextUpsell = selectedProduct ? upsell.upsellYes : upsell.upsellNo;

    if (nextUpsell) {
      setUpsellsList((list) => [...list, nextUpsell]);
      nextSlide();
    } else {
      void handleSubmit();
    }
  };

  return (
    <>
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
      <Carousel
        autoHeight
        slidesPerViewPerBreakpoint={1}
        swiperRef={swiperRef}
        hideNavigation
        initialSlide={initialSlide}
        onInit={(swiper) => {
          analytics.track('Element Visible', {
            element_id: 'upsell-slide',
            type: 'CAROUSEL',
            parent_id: 'Upsell Page',
            context: {
              slideIndex: swiper.activeIndex,
              offeringId: upsellsList[swiper.activeIndex]?.offering.id,
              offeringName:
                upsellsList[swiper.activeIndex]?.offering.readableTitle
            }
          });
        }}
        onSlideChange={(swiper) => {
          setInitialSlide(swiper.activeIndex + 1);
          analytics.track('Element Visible', {
            element_id: 'upsell-slide',
            type: 'CAROUSEL',
            parent_id: 'Upsell Page',
            context: {
              slideIndex: swiper.activeIndex,
              offeringId: upsellsList[swiper.activeIndex]?.offering.id,
              offeringName:
                upsellsList[swiper.activeIndex]?.offering.readableTitle
            }
          });
        }}
      >
        {upsellsList.map((upsell, index) => (
          <OfferingUpsell
            key={index}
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
