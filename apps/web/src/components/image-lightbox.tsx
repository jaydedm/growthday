import { UploadedImage } from '@/components/image-upload-list/image-upload-item';
import { useS3Images } from '@/hooks/use-s3-images';
import { useMemo } from 'react';
import {
  Lightbox,
  LightboxExternalProps,
  SlideImage
} from 'yet-another-react-lightbox';
import { Fullscreen } from 'yet-another-react-lightbox/plugins';

import 'yet-another-react-lightbox/styles.css';

export type ImageLightboxProps = Omit<LightboxExternalProps, 'slides'> & {
  images: UploadedImage[];
  enablePrivacy?: boolean;
};

export function ImageLightbox({
  images,
  enablePrivacy,
  ...props
}: ImageLightboxProps) {
  const result = useS3Images(...images.map((images) => images.s3Key));
  const slides = useMemo(() => {
    return images.map(
      (image, index): SlideImage => ({
        height: image.height!,
        width: image.width!,
        src: result[index].data?.url.href ?? '',
        type: 'image',
        imageFit: 'contain',
        alt: ''
      })
    );
  }, [images, result]);

  return (
    <Lightbox
      controller={{
        closeOnPullDown: true,
        closeOnBackdropClick: true,
        aria: true
      }}
      plugins={[Fullscreen]}
      {...props}
      carousel={{
        ...props.carousel,
        imageProps: {
          ...props.carousel?.imageProps,
          style: {
            ...props.carousel?.imageProps?.style,
            borderRadius: 6
          },
          ...(enablePrivacy && { ['data-dd-privacy']: 'mask' })
        }
      }}
      slides={slides}
    />
  );
}
