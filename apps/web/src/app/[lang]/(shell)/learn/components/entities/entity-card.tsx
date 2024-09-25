'use client';

import {
  EntityImage,
  EntityImageType,
  RecommendedItem
} from '@/__generated__/API';
import { ListEntityItem } from '@/api/entities/types';
import { AspectRatio } from '@/components/aspect-ratio';
import { TypographyEllipsis } from '@/components/typography-ellipsis';
import { findEntityImages } from '@/utils/find-entity';
import { getEntityPath } from '@/utils/get-entity-path';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import Image from 'next/image';
import { ReactNode, useMemo } from 'react';
import { useIntersectionObserver } from 'usehooks-ts';
import { ENTITY_BLUR_HASH } from '../../constants/blur-hash';

export type TrackingProps = {
  interactionSessionId?: string;
  parent_id: string;
  [key: string]: any;
};

export type EntityCardProps = {
  entity: ListEntityItem | RecommendedItem;
  children?: ReactNode;
  imageSelectionOrder?: EntityImageType[];
  aspectRatio?: [number, number] | undefined;
  trackingProps?: TrackingProps;
};

export function EntityCard({
  entity,
  children,
  imageSelectionOrder = [
    EntityImageType.TITLE,
    EntityImageType.BACKGROUND,
    EntityImageType.THUMBNAIL,
    EntityImageType.LANDSCAPE,
    EntityImageType.PORTRAIT
  ],
  aspectRatio,
  trackingProps
}: EntityCardProps) {
  const title = entity.title ?? 'Title';

  const entityImage = useMemo(() => {
    const images = findEntityImages(entity, ...imageSelectionOrder);
    return (
      (images[0] as EntityImage) || (entity?.images?.[0] as EntityImage) || null
    );
  }, [entity, imageSelectionOrder]);

  const href = useMemo(
    () => (entity ? getEntityPath(entity) : undefined),
    [entity]
  );

  // IntersectionObserver to track Card visibility.
  // FreezeOnceVisible to ensure we only report visibility once.
  const { ref } = useIntersectionObserver({
    threshold: 1,
    freezeOnceVisible: true,
    onChange: (isIntersecting, entry) => {
      if (isIntersecting) {
        analytics.track('Element Visible', {
          element_id: entity.slugId,
          type: 'CARD',
          ...trackingProps
        });
      }
    }
  });

  const handleClick = () => {
    analytics.track('Click', {
      element_id: entity.slugId,
      type: 'CARD',
      ...trackingProps
    });
  };

  return (
    <Card>
      <CardActionArea
        href={href ?? ''}
        aria-label={title}
        onClick={handleClick}
      >
        <AspectRatio sx={{ flexShrink: 0 }} ratio={aspectRatio}>
          {entityImage ? (
            <Image
              placeholder="blur"
              blurDataURL={ENTITY_BLUR_HASH}
              loading="lazy"
              fill
              style={{ objectFit: 'contain' }}
              src={entityImage.url}
              alt={title}
              sizes="600px"
            />
          ) : (
            <TypographyEllipsis
              variant="h6"
              rows={3}
              sx={{
                fontWeight: 'medium',
                textAlign: 'center',
                minWidth: 'calc(100% - 32px)',
                position: 'absolute',
                left: '50%',
                top: '50%',
                transform: 'translate(-50%, -50%)'
              }}
            >
              {title}
            </TypographyEllipsis>
          )}
        </AspectRatio>
        <div ref={ref} />
        {children}
      </CardActionArea>
    </Card>
  );
}
