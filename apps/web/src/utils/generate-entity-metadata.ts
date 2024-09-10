import { EntityImageType } from '@/__generated__/API';
import { EntityItem, ParentEntityItem } from '@/api/entities/types';
import { staticImages } from '@/utils/static-images';
import { findEntityImages } from './find-entity';
import { htmlToText } from 'html-to-text';

export function generateEntityMetadata(entity: EntityItem | ParentEntityItem) {
  const title = entity.shareContent?.title || entity.title;

  const description = htmlToText(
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
    image = (staticImages.socialShare as any)[entity.entityType];
  }

  const APP_URL = process.env.APP_URL ?? '';

  return {
    title,
    description,
    metadataBase: APP_URL ? new URL(APP_URL) : null,
    openGraph: {
      title,
      description,
      images: image
    },
    twitter: {
      title,
      description,
      images: image
    }
  };
}
