'use client';

import { Carousel } from '@/components/carousel';
import { authStore } from '@/stores/auth-store';
import jsCookie from 'js-cookie';
import { useRouter } from 'next/navigation';
import { MutableRefObject, useRef, useState } from 'react';
import { SwiperRef } from 'swiper/react';
import { OfferingOrderBump } from './offerings/offering-order-bump';
import { OfferingUpsell } from './offerings/offering-upsell';
import { Offering, OfferingStack, OfferingStackUpsell } from '../api/types';
import { isFreeCampaign } from '../utils/is-free-campaign';
import { isMembershipCampaign } from '../utils/is-membership-campaign';
import { OfferingMain } from './offerings/offering-main';
import { useGetOfferingStackUpsell, useStreamingGetCampaign } from '../api/get';

export type CampaignPageContentProps = {
  slug: string;
};

export function CampaignPageContent({ slug }: CampaignPageContentProps) {
  const { data: campaign } = useStreamingGetCampaign(slug);
  const router = useRouter();

  const offeringStack = campaign?.offeringStack as OfferingStack;
  const mainOffering = offeringStack?.offering as Offering;
  const orderBump = offeringStack?.orderBump as Offering;

  const isFree = isFreeCampaign(mainOffering);
  const isMembership = isMembershipCampaign(mainOffering);

  const { data: offeringStackUpsell } = useGetOfferingStackUpsell(
    campaign?.offeringStackId ?? ''
  );

  const swiperRef = useRef<SwiperRef>(null) as MutableRefObject<SwiperRef>;
  const [initialSlide, setInitialSlide] = useState(1);
  const [selectedUpsellsId, setSelectedUpsellsId] = useState<string[]>([]);
  const [upsellsList, setUpsellsList] = useState<OfferingStackUpsell[]>([]);

  const nextSlide = () => {
    window.scrollTo(0, 0);
    setTimeout(() => {
      swiperRef.current.swiper.slideNext();
    });
  };

  const handleFinish = () => {
    const latestUser = authStore.get.user();
    const isProfileComplete =
      latestUser?.['custom:profile_completed'] === 'true';

    if (!isMembership) {
      // Skip onboarding if the campaign offering is not membership (Mastery)
      // for the current session only. As soon as user closes the browser or
      // tab, and re-opens it, they'll see the onboarding.
      jsCookie.set('skip-onboarding', 'true');
    }

    if (isProfileComplete) {
      router.push('/');
    } else {
      router.push('/profile/complete');
    }
  };

  const handleNext = (upsell: OfferingStackUpsell, selected: boolean) => {
    if (selected) {
      const selectedUpsellsId = upsell.offering.id;
      setSelectedUpsellsId((ids) => [...ids, selectedUpsellsId]);
    }

    const nextUpsell = selected ? upsell.upsellYes : upsell.upsellNo;

    if (nextUpsell) {
      setUpsellsList((list) => [...list, nextUpsell]);
      nextSlide();
    } else {
      // TODO: Buy upsells api call
      handleFinish();
    }
  };

  const handleAfterSubmit = () => {
    // TODO: Buy campaign main offering, subscription or offer
    if (offeringStackUpsell) {
      setUpsellsList([offeringStackUpsell]);
      nextSlide();
    } else {
      handleFinish();
    }
  };

  return (
    <Carousel
      autoHeight
      slidesPerViewPerBreakpoint={1}
      swiperRef={swiperRef}
      hideNavigation
      initialSlide={initialSlide}
      onSlideChange={(swiper) => setInitialSlide(swiper.activeIndex + 1)}
    >
      {mainOffering && (
        <OfferingMain
          afterSubmit={handleAfterSubmit}
          isFree={isFree}
          offering={mainOffering}
        >
          {orderBump && <OfferingOrderBump offering={orderBump} />}
        </OfferingMain>
      )}
      {upsellsList.map((upsell, index) => (
        <OfferingUpsell
          key={index}
          offering={upsell.offering}
          onNext={(selected) => handleNext(upsell, selected)}
        />
      ))}
    </Carousel>
  );
}
