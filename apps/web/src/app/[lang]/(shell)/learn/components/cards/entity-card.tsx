import { EntityImageType } from '@/__generated__/API';
import { TypographyEllipsis } from '@/components/typography-ellipsis';
import { findEntityImages } from '@/utils/find-entity';
import { getEntityPath } from '@/utils/get-entity-path';
import { AspectRatio } from '@/components/aspect-ratio';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import Image from 'next/image';
import { ListEntityItem } from '@/api/entities/types';
import { ReactNode } from 'react';

export type EntityCardProps = {
  entity: ListEntityItem;
  children?: ReactNode;
};

export function EntityCard({ entity, children }: EntityCardProps) {
  const entityImage = Array.isArray(entity.images)
    ? findEntityImages(
        entity,
        EntityImageType.TITLE,
        EntityImageType.BACKGROUND,
        EntityImageType.THUMBNAIL,
        EntityImageType.LANDSCAPE,
        EntityImageType.PORTRAIT
      )[0] || entity.images[0]
    : undefined;

  const href = entity ? getEntityPath(entity) : undefined;

  return (
    <Card>
      <CardActionArea href={href ?? ''}>
        <AspectRatio sx={{ flexShrink: 0 }}>
          {entityImage ? (
            <Image
              fill
              style={{ objectFit: 'contain' }}
              src={entityImage.url}
              alt={entity.title}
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
              {entity.title}
            </TypographyEllipsis>
          )}
        </AspectRatio>
        {children}
      </CardActionArea>
    </Card>
  );
}
