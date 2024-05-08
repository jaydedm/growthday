import { ImageType } from '@/API';
import { GetEntityItem } from '@/app/[lang]/(shell)/learn/types';
import { findEntityImages } from '@/app/[lang]/(shell)/learn/utils/find-entity';
import markdownToTxt from 'markdown-to-txt';
import type { Metadata } from 'next';

export function generateEntityMetadata(entity: GetEntityItem): Metadata {
  const title = entity.shareContent?.title || entity.title;

  const description = markdownToTxt(
    entity.shareContent?.description || entity.description || ''
  );

  const image =
    findEntityImages(
      entity,
      ImageType.Title,
      ImageType.Landscape,
      ImageType.Background,
      ImageType.Thumbnail
    )?.[0]?.url ?? '';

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
