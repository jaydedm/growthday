'use client';

import { EntityImageType } from '@/__generated__/API';
import { AspectRatio } from '@/components/aspect-ratio';
import {
  findEntityImages,
  FindEntityImagesEntityType
} from '@/utils/find-entity';
import { Skeleton } from '@mui/material';
import Image from 'next/image';
import { useEffect, useState } from 'react';

interface EntityCardImageProps {
  entity: FindEntityImagesEntityType;
  width: number | undefined;
  priority?: boolean;
}

export function EntityCardImage({
  entity,
  width,
  priority = false
}: EntityCardImageProps) {
  const [imageLoading, setImageLoading] = useState(true);
  const mediaImage =
    entity && Array.isArray(entity.images)
      ? findEntityImages(
          entity,
          EntityImageType.TITLE,
          EntityImageType.BACKGROUND,
          EntityImageType.THUMBNAIL,
          EntityImageType.LANDSCAPE,
          EntityImageType.PORTRAIT
        )[0] || entity.images[0]
      : undefined;

  useEffect(() => {
    if (!mediaImage) {
      setImageLoading(false);
    }
  }, [mediaImage]);

  return (
    <AspectRatio
      sx={{
        width,
        flexShrink: 0
      }}
    >
      {mediaImage ? (
        <Image
          fill
          sizes={'600px'}
          style={{ objectFit: 'contain', borderRadius: 6 }}
          src={mediaImage.url}
          alt={entity?.title ?? ''}
          onLoad={() => setImageLoading(false)}
          priority={priority}
        />
      ) : (
        <Skeleton
          variant="rectangular"
          width="100%"
          height="100%"
          sx={{ borderRadius: 1 }}
          animation={false}
        />
      )}
      {imageLoading && (
        <Skeleton
          variant="rectangular"
          width="100%"
          height="100%"
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            zIndex: 1,
            borderRadius: 1
          }}
        />
      )}
    </AspectRatio>
  );
}
