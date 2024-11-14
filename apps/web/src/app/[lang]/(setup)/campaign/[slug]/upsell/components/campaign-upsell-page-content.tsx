'use client';

import { usePurchaseProducts } from '@/api/payments/purchase';
import { Product } from '@/api/payments/types';
import { AlertDialog } from '@/components/alert-dialog';
import { Loading } from '@/components/loading';
import { snackbarStore } from '@/stores/snackbar-store';
import { Trans } from '@lingui/macro';
import { useLingui } from '@lingui/react';
import Box from '@mui/material/Box';
import { bindDialog, usePopupState } from 'material-ui-popup-state/hooks';
import { Carousel } from '@/components/carousel';
import { useRouter } from 'next/navigation';
import { MutableRefObject, useEffect, useRef, useState } from 'react';
import { SwiperRef } from 'swiper/react';
import { OfferingUpsell } from '../../components/offerings/offering-upsell';
import { OfferingStackUpsell } from '../../api/types';
import { useStreamingGetOfferingStackUpsell } from '../../api/get';
import TaskAltIcon from '@mui/icons-material/TaskAlt';

export type CampaignPageContentProps = {
  slug: string;
};

export function CampaignUpsellPageContent({ slug }: CampaignPageContentProps) {
  const router = useRouter();
  const { i18n } = useLingui();
  const popupState = usePopupState({ variant: 'dialog' });

  const { data: offeringStackUpsell } =
    useStreamingGetOfferingStackUpsell(slug);
  const purchaseProducts = usePurchaseProducts();

  const swiperRef = useRef<SwiperRef>(null) as MutableRefObject<SwiperRef>;
  const [initialSlide, setInitialSlide] = useState(1);
  const [upsellsList, setUpsellsList] = useState<OfferingStackUpsell[]>([]);
  const selectedOfferingProductsRef = useRef<
    Array<{ offeringId: string; product: Product }>
  >([]);
  const [orderProcessed, setOrderProcessed] = useState(false);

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
    if (selectedOfferingProductsRef.current.length) {
      try {
        popupState.open();
        await purchaseProducts(selectedOfferingProductsRef.current);
        setOrderProcessed(true);
      } catch (e) {
        snackbarStore.set.create('error', i18n.t('error.something-went-wrong'));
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
        onSlideChange={(swiper) => setInitialSlide(swiper.activeIndex + 1)}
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
