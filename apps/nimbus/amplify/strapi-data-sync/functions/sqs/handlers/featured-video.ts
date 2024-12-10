import { v5 as uuidV5 } from 'uuid';
import { toHTML } from '../../../../utils/html';
import { EntityModel } from '../appsync-models/entity';
import { toEntityImage } from '../custom-types/entity-image';
import { toRequiredEntitlements } from '../custom-types/required-entitlements';
import { toShareContent } from '../custom-types/share-content';
import { IFeaturedVideo } from '../strapi';
import { SyncHandler } from '../sync-handler';
import { CreateEntityInput } from '../types';
import { UUID_NAMESPACE } from '../utils/uuid-namespace';
import { AssetHandler } from './asset';

export class FeaturedVideoHandler extends SyncHandler {
  constructor() {
    super(EntityModel, {
      hasMany: {
        asset: {
          modelKey: 'entityId',
          handler: new AssetHandler()
        }
      }
    });
  }

  getSlugId(entry: IFeaturedVideo) {
    return uuidV5('FEATURED_VIDEO' + entry.publish_at, UUID_NAMESPACE);
  }

  transformRawEntry(entry: IFeaturedVideo): any {
    super.transformRawEntry(entry);
    const entityId = this.getSlugId(entry);
    const asset = entry?.media as any;
    if (asset) {
      asset['parentId'] = entityId;
    }
    const transformedEntry = {
      ...entry,
      asset
    };
    console.log(
      `[transformedEntry ${this.modelName}] Transformed Entry `,
      JSON.stringify(transformedEntry, null, 2)
    );
    return transformedEntry;
  }

  transform(entry: IFeaturedVideo): CreateEntityInput {
    super.transform(entry);
    return {
      id: this.getSlugId(entry),
      rootEntityId: null,
      entityType: 'FEATURED_VIDEO',
      title: entry.title ?? '',
      order: 0,
      description: toHTML(entry.description),
      publishAt: entry.publish_at,
      visibility: 'PUBLIC',
      liveState: 'ON_DEMAND',
      requiredEntitlements: toRequiredEntitlements(entry.entitlement),
      enforceEntitlementsAt: entry.entitlement?.enforceEntitlementsAt,
      shareContent: entry.shareContent
        ? toShareContent(entry.shareContent)
        : null,
      images: [
        ...(entry.media?.cover
          ? [toEntityImage(entry.media?.cover, 'THUMBNAIL')]
          : [])
      ]
    };
  }
}
