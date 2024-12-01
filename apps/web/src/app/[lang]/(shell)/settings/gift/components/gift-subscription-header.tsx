'use client';
import { i18n } from '@lingui/core';
import { AspectRatio } from '@/components/aspect-ratio';
import Image from 'next/image';
import { useStreamGiftSubscriptionOfferings } from '../api/read-client';

export function GiftSubscriptionHeader() {
  const { data } = useStreamGiftSubscriptionOfferings();

  const image = data?.image;
  if (!image?.url) {
    return null;
  }

  return (
    <AspectRatio ratio={[image.width ?? 0, image.height ?? 0]}>
      <Image
        src={image.url}
        // LCP
        priority
        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        fill
        alt={i18n.t({
          id: 'settings.gift-subscripton.header-alt',
          message: 'Gift subscriptions'
        })}
      />
    </AspectRatio>
  );
}
