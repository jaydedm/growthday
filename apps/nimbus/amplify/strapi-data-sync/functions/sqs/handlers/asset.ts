import { v5 as uuidV5 } from 'uuid';
import path from 'path';
import { AssetModel } from '../appsync-models/asset';
import { AssetType, CreateAssetInput } from '../types';
import {
  getAssetTypeFromType,
  getAssetTypeFromUrl
} from '../utils/get-asset-type';
import { UUID_NAMESPACE } from '../utils/uuid-namespace';
import { SyncHandler } from '../sync-handler';

export class AssetHandler extends SyncHandler {
  constructor() {
    super(AssetModel);
  }

  transform(entry: any): CreateAssetInput {
    super.transform(entry);
    let locator = entry.url;
    let entryType: AssetType = entry.mime || entry.type;
    let assetType: AssetType;

    if (entry.url) {
      locator = entry.url;
    } else if (entry.wistiaId) {
      locator = entry.wistiaId;
      entryType = 'WISTIA_ID';
    } else if (entry.vimeoId) {
      locator = entry.vimeoId;
      entryType = 'VIMEO_ID';
    } else if (entry.file) {
      locator = entry.file.url;
      entryType = entry.file?.mime || entry.file?.type;
    }

    if (entryType) {
      assetType = getAssetTypeFromType(entryType.toLowerCase())!;
    } else {
      const fromUrl = getAssetTypeFromUrl(locator);
      locator = fromUrl.locator;
      assetType = fromUrl.assetType!;
    }

    const fileName = path.basename(locator);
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
