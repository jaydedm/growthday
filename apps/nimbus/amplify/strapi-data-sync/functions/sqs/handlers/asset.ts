import path from 'path';
import { v5 as uuidV5 } from 'uuid';
import { AssetModel } from '../appsync-models/asset';
import { SyncHandler } from '../sync-handler';
import { AssetType, CreateAssetInput } from '../types';
import {
  getAssetTypeFromType,
  getAssetTypeFromUrl
} from '../utils/get-asset-type';
import { isLibsynAsset, transformLibsynAsset } from '../utils/libsyn-asset';
import { runGraphqlQuery } from '../utils/run-graphql-query';
import { UUID_NAMESPACE } from '../utils/uuid-namespace';

/**
 * Handles the transformation of various media types from Strapi.
 */
export class AssetHandler extends SyncHandler {
  constructor() {
    super(AssetModel);
  }

  get queryForListByEntityId() {
    return /* GraphQL */ `
      query listAssetByEntityId(
        $entityId: ID!
      ) {
        assets: listAssetByEntityId(
          entityId: $entityId
          limit: 1000
        ) {
          items {
            ${this.queryReturnFields}
          }
          nextToken
        }
      }
    `;
  }

  get queryForListByOfferingId() {
    return /* GraphQL */ `
      query listAssetByOfferingId(
        $offeringId: ID!
      ) {
        assets: listAssetByOfferingId(
          offeringId: $offeringId
          limit: 1000
        ) {
          items {
            ${this.queryReturnFields}
          }
          nextToken
        }
      }
    `;
  }

  async list(filter: any, nextToken?: string | null): Promise<any[]> {
    if (filter.entityId) {
      const entityId = filter.entityId.eq;

      this.logger.info(
        `[${this.modelName} list] Listing by entity id:`,
        entityId
      );
      const response = (
        await runGraphqlQuery(this.queryForListByEntityId, this.logger, {
          entityId
        })
      )['assets'];

      return response.items;
    } else if (filter.offeringId) {
      const offeringId = filter.offeringId.eq;

      this.logger.info(
        `[${this.modelName} list] Listing by offering id:`,
        offeringId
      );
      const response = (
        await runGraphqlQuery(this.queryForListByOfferingId, this.logger, {
          offeringId
        })
      )['assets'];

      return response.items;
    } else {
      return super.list(filter, nextToken);
    }
  }

  getSlugId(entry: any) {
    return uuidV5(
      entry.parentId + entry.locator + entry.assetType,
      UUID_NAMESPACE
    );
  }

  async transformRawEntry(entry: any) {
    let locator =
      entry.url?.trim() ||
      entry.wistiaId ||
      entry.vimeoId ||
      entry.file?.url ||
      '';
    let entryType: AssetType = entry.mime || entry.type;
    let assetType: AssetType = 'VIDEO_URL';

    if (entry.url?.trim()) {
    } else if (entry.wistiaId) {
      entryType = 'WISTIA_ID';
    } else if (entry.vimeoId) {
      entryType = 'VIMEO_ID';
    } else if (entry.file) {
      entryType = entry.file?.mime || entry.file?.type;
    }

    if (entryType) {
      assetType = getAssetTypeFromType(entryType.toLowerCase())!;
    } else if (locator) {
      const fromUrl = getAssetTypeFromUrl(locator);
      locator = fromUrl.locator;
      assetType = fromUrl.assetType!;
    }

    const fileName = locator ? path.basename(locator) : '';

    if (assetType === 'AUDIO_URL' && isLibsynAsset(locator)) {
      locator = await transformLibsynAsset({ locator, fileName }, this.logger);
    }

    return {
      ...entry,
      fileName,
      entryType,
      locator,
      assetType
    };
  }

  /**
   * Transforms an input entry into a structured `CreateAssetInput` object.
   *
   * @param entry - The raw input entry to transform.
   * @returns A `CreateAssetInput` object with the required fields.
   */
  transform(entry: any): CreateAssetInput {
    super.transform(entry);

    const title = entry.title || entry.name || entry.fileName || '';

    return {
      id: this.getSlugId(entry),
      locator: entry.locator,
      title,
      assetType: entry.assetType,
      description: entry.description || ''
    };
  }
}
