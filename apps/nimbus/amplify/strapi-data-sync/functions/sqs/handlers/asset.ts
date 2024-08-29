import path from 'path';
import { v5 as uuidV5 } from 'uuid';
import { AssetModel } from '../appsync-models/asset';
import { SyncHandler } from '../sync-handler';
import { AssetType, CreateAssetInput } from '../types';
import {
  getAssetTypeFromType,
  getAssetTypeFromUrl
} from '../utils/get-asset-type';
import { UUID_NAMESPACE } from '../utils/uuid-namespace';

/**
 * Handles the transformation of various media types from Strapi.
 */
export class AssetHandler extends SyncHandler {
  constructor() {
    super(AssetModel);
  }

  /**
   * Transforms an input entry into a structured `CreateAssetInput` object.
   *
   * @param entry - The raw input entry to transform.
   * @returns A `CreateAssetInput` object with the required fields.
   */
  transform(entry: any): CreateAssetInput {
    super.transform(entry);
    let locator =
      entry.url?.trim() ||
      entry.wistiaId ||
      entry.vimeoId ||
      entry.file?.url ||
      '';
    let entryType: AssetType = entry.mime || entry.type;
    let assetType: AssetType = 'VIDEO_URL';

    if (entry.url) {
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
    const title = entry.title || entry.name || fileName || '';
    const description = entry.description || '';

    return {
      id: uuidV5(entry.parentId + locator + assetType, UUID_NAMESPACE),
      locator,
      title,
      assetType,
      description
    };
  }
}
