import { v5 as uuidV5 } from 'uuid';
import { EntityModel } from '../appsync-models/entity';
import { CreateEntityInput } from '../types';
import { toHTML } from '../../../../utils/html';
import { UUID_NAMESPACE } from '../utils/uuid-namespace';
import { toShareContent } from '../custom-types/share-content';
import { toEntityImage } from '../custom-types/entity-image';
import { SyncHandler } from '../sync-handler';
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

  getSlugId(entry: any) {
    return uuidV5('FEATURED_VIDEO' + entry.publish_at, UUID_NAMESPACE);
  }

  transformRawEntry(entry: any): any {
    super.transformRawEntry(entry);
    const slugId = this.getSlugId(entry);
    const asset = entry?.media;
    if (asset) {
      asset['parentId'] = slugId;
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

  transform(entry: any): CreateEntityInput {
    super.transform(entry);
    return {
      slugId: this.getSlugId(entry),
      rootSlugId: null,
      entityType: 'FEATURED_VIDEO',
      title: entry.title,
      order: entry.order || 0,
      description: toHTML(entry.description),
      publishAt: entry.publish_at,
      visibility: 'PUBLIC',
      liveState: 'ON_DEMAND',
      shareContent: entry.shareContent
        ? toShareContent(entry.shareContent)
        : null,
      images: [
        ...(entry.media?.cover || entry.thumbnail
          ? [toEntityImage(entry.media?.cover || entry.thumbnail, 'THUMBNAIL')]
          : [])
      ]
    };
  }
}
