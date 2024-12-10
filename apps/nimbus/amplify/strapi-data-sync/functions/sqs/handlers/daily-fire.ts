import path from 'path';
import { v5 as uuidV5 } from 'uuid';
import { toHTML } from '../../../../utils/html';
import { EntityModel } from '../appsync-models/entity';
import { toRequiredEntitlements } from '../custom-types/required-entitlements';
import { toShareContent } from '../custom-types/share-content';
import { SyncHandler } from '../sync-handler';
import { CreateEntityInput, DailyFireEntry } from '../types';
import { UUID_NAMESPACE } from '../utils/uuid-namespace';
import { AssetHandler } from './asset';

export class DailyFireHandler extends SyncHandler {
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

  getSlugId(entry: DailyFireEntry) {
    return uuidV5('DAILYFIRE' + entry.publish_at, UUID_NAMESPACE);
  }

  transformRawEntry(entry: DailyFireEntry): any {
    super.transformRawEntry(entry);
    const entityId = this.getSlugId(entry);
    let asset = entry?.audioContent as any;
    if (!asset) {
      const url = entry?.audioLink?.trim();
      if (url) {
        const name = path.basename(url);
        asset = {
          url,
          name
        };
      }
    }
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

  transform(entry: DailyFireEntry): CreateEntityInput {
    super.transform(entry);

    return {
      id: this.getSlugId(entry),
      rootEntityId: null,
      title: entry.title ?? '',
      order: entry.order || 0,
      description: toHTML(entry.subTitle),
      entityType: 'DAILYFIRE',
      visibility: 'PUBLIC',
      liveState: 'ON_DEMAND',
      publishAt: entry.publish_at,
      shareContent: entry.shareContent
        ? toShareContent(entry.shareContent)
        : null,
      requiredEntitlements: toRequiredEntitlements(entry.entitlement),
      enforceEntitlementsAt: entry.entitlement?.enforceEntitlementsAt
    };
  }
}
