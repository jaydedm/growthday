import { EntityImageType } from '@/__generated__/API';
import { EntityItem, ParentEntityItem } from '@/api/entities/types';
import { staticImages } from '@/utils/static-images';
import { findEntityImages } from './find-entity';
import markdownToTxt from 'markdown-to-txt';
import type { Metadata } from 'next';

export function generateEntityMetadata(
  entity: EntityItem | ParentEntityItem
): Metadata {
  const title = entity.shareContent?.title || entity.title;

  const description = markdownToTxt(
    entity.shareContent?.description || entity.description || ''
  );

  let image =
    findEntityImages(
      entity,
      EntityImageType.TITLE,
      EntityImageType.LANDSCAPE,
      EntityImageType.BACKGROUND,
      EntityImageType.THUMBNAIL
    )?.[0]?.url ?? '';

  if (!image) {
    image = staticImages.socialShare[entity.entityType];
  }

  const APP_URL = process.env.APP_URL ?? '';

  return {
    title,
    description,
    metadataBase: APP_URL ? new URL(APP_URL) : null,
    openGraph: {
      title,
      description,
      images: image,
    },
    twitter: {
      title,
      description,
      images: image,
    },
  };
}
