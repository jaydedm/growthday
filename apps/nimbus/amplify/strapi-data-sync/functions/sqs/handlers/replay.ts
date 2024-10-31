import dayjs from 'dayjs';
import { toHTML } from '../../../../utils/html';
import { EntityModel } from '../appsync-models/entity';
import { toEntityImage } from '../custom-types/entity-image';
import { toRequiredEntitlements } from '../custom-types/required-entitlements';
import { toShareContent } from '../custom-types/share-content';
import { SyncHandler } from '../sync-handler';
import { CreateEntityInput } from '../types';
import { AssetsBuilder } from '../utils/asset-builder';
import { AssetHandler } from './asset';

export class ReplayHandler extends SyncHandler {
  constructor() {
    super(EntityModel, {
      hasMany: {
        assets: {
          modelKey: 'entityId',
          handler: new AssetHandler()
        },
        worksheetContents: {
          modelKey: 'entityId',
          handler: new AssetHandler()
        }
      }
    });
  }

  getSlugId(entry: any) {
    return entry.nameUid;
  }

  transformRawEntry(entry: any): any {
    super.transformRawEntry(entry);

    const entityId = this.getSlugId(entry);
    const assets: any[] = new AssetsBuilder(entry, entityId)
      .transform()
      .transformOldWistiaAssets()
      .build();

    const contentTags = [
      entry.guestName,
      entry.topic,
      entry.author,
      entry.instructor,
      entry.authorProfile?.name
    ].filter(Boolean);

    // make unique using Set
    const tags = [...new Set(contentTags)].map((tag) => ({
      id: tag,
      name: tag
    }));

    const transformedEntry = {
      ...entry,
      assets,
      tags
    };

    console.log(
      `[transformedEntry ${this.modelName}] Transformed Entry `,
      JSON.stringify(transformedEntry, null, 2)
    );
    return transformedEntry;
  }

  transform(entry: any): CreateEntityInput {
    super.transform(entry);

    return {
      id: this.getSlugId(entry),
      rootEntityId: null,
      title: entry.name,
      order: entry.order || 0,
      description: toHTML(entry.description),
      entityType: 'REPLAY',
      liveState: 'ON_DEMAND',
      publishAt: entry.publishedAt
        ? dayjs(entry.publishedAt).format('YYYY-MM-DD')
        : null,
      visibility: entry.retired
        ? 'PRIVATE'
        : entry.unlisted
          ? 'UNLISTED'
          : 'PUBLIC',
      requiredEntitlements: toRequiredEntitlements(entry.entitlement),
      enforceEntitlementsAt: entry.entitlement?.enforceEntitlementsAt,
      shareContent: entry.shareContent
        ? toShareContent(entry.shareContent)
        : null,
      tags: [entry?.topic],
      images: [
        ...(entry.background
          ? [toEntityImage(entry.background, 'BACKGROUND')]
          : []),
        ...(entry.verticalThumbnail
          ? [toEntityImage(entry.verticalThumbnail, 'PORTRAIT')]
          : []),
        ...(entry.dashboardThumbnail
          ? [toEntityImage(entry.dashboardThumbnail, 'LANDSCAPE')]
          : []),
        ...(entry.thumbnail
          ? [toEntityImage(entry.thumbnail, 'THUMBNAIL')]
          : []),
        ...(entry.media?.cover || entry.thumbnail
          ? [toEntityImage(entry.media?.cover || entry.thumbnail, 'THUMBNAIL')]
          : [])
      ]
    };
  }
}
