import { CdnImage } from '@/api/cdn/types';
import { useMemo } from 'react';
import {
  Lightbox,
  LightboxExternalProps,
  SlideImage
} from 'yet-another-react-lightbox';
import { Fullscreen } from 'yet-another-react-lightbox/plugins';

import 'yet-another-react-lightbox/styles.css';

export type CdnImageLightboxProps = Omit<LightboxExternalProps, 'slides'> & {
  images: CdnImage[];
};

export function CdnImageLightbox({ images, ...props }: CdnImageLightboxProps) {
  const slides = useMemo(() => {
    return images.map(
      (image): SlideImage => ({
        height: image.height ?? 0,
        width: image.width ?? 0,
        src: image.url ?? '',
        type: 'image',
        imageFit: 'contain',
        alt: ''
      })
    );
  }, [images]);

  return (
    <Lightbox
      controller={{
        closeOnPullDown: true,
        closeOnBackdropClick: true,
        aria: true
      }}
      carousel={{
        imageProps: {
          style: {
            borderRadius: 6
          }
        }
      }}
      plugins={[Fullscreen]}
      {...props}
      slides={slides}
    />
  );
}
