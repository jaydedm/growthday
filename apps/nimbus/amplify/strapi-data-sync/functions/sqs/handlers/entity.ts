import dayjs from 'dayjs';
import { toHTML } from '../../../../utils/html';
import { EntityModel } from '../appsync-models/entity';
import { toEntityImage } from '../custom-types/entity-image';
import { toShareContent } from '../custom-types/share-content';
import {
  EnumEntityEntityType,
  EnumEntityVisibility,
  IEntity
} from '../strapi/entity';
import { SyncHandler } from '../sync-handler';
import { CreateEntityInput, EntityVisibility } from '../types';
import { AssetsBuilder } from '../utils/asset-builder';
import { AssetHandler } from './asset';

export class EntityHandler extends SyncHandler {
  constructor() {
    super(EntityModel, {
      hasMany: {
        assets: {
          modelKey: 'entityId',
          handler: new AssetHandler()
        }
      }
    });
  }

  getSlugId(entry: any) {
    return entry.slugId;
  }

  transformRawEntry(entry: any): any {
    super.transformRawEntry(entry);

    const slugId = this.getSlugId(entry);
    const assets = new AssetsBuilder(entry, slugId).transform().build();

    const transformedEntry = {
      ...entry,
      assets
    };

    console.log(
      `[transformedEntry ${this.modelName}] Transformed Entry `,
      JSON.stringify(transformedEntry, null, 2)
    );
    return transformedEntry;
  }

  transform(entry: IEntity): CreateEntityInput {
    super.transform(entry);

    this.validateEntityType(entry.entityType);
    this.validateVisibility(entry.visibility);

    const transformedEntry: CreateEntityInput = {
      slugId: this.getSlugId(entry),
      title: entry.title,
      description: toHTML(entry.description),
      entityType: entry.entityType,
      visibility: entry.visibility as EntityVisibility,
      validUntil: entry.validUntil ? dayjs(entry.validUntil).toISOString() : '',
      duration: entry.duration,
      shareContent: entry.shareContent
        ? toShareContent(entry.shareContent)
        : null,
      images: entry.images
        ? entry.images.map((it: any) => toEntityImage(it.image, it.imageType))
        : [],
      publishAt: entry.publishedAt
        ? dayjs(entry.publishedAt).format('YYYY-MM-DD')
        : null
    };

    this.logger.info('Final transformed entry', { transformedEntry });

    return transformedEntry;
  }

  validateEntityType(entityType: string) {
    const isSupported = Object.values(EnumEntityEntityType).includes(
      entityType as EnumEntityEntityType
    );
    if (!isSupported) {
      throw new Error(`Unsupported entity type: ${entityType}`);
    }
  }

  validateVisibility(visibility: string) {
    const isSupported = Object.values(EnumEntityVisibility).includes(
      visibility as EnumEntityVisibility
    );
    if (!isSupported) {
      throw new Error(`Unsupported visibility: ${visibility}`);
    }
  }
}
