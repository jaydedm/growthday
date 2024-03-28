import path from "path";
import {
  getAssetTypeFromType,
  getAssetTypeFromUrl,
} from "../../utils/get-asset-type";
import { toBase64 } from "../../utils/to-base64";
import { SyncHandler } from "../sync-handler";

export class AssetHandler extends SyncHandler {
  constructor() {
    super("Asset");
  }

  transform(entry: any): any {
    super.transform(entry);
    let locator = entry.url;
    let entryType = entry.mime || entry.type;

    if (entry.url) {
      locator = entry.url;
    } else if (entry.wistiaId) {
      locator = entry.wistiaId;
      entryType = "WISTIA_ID";
    } else if (entry.vimeoId) {
      locator = entry.vimeoId;
      entryType = "VIMEO_ID";
    } else if (entry.file) {
      locator = entry.file.url;
      entryType = entry.file?.mime || entry.file?.type;
    }

    const assetType = entryType
      ? getAssetTypeFromType(entryType.toLowerCase())
      : getAssetTypeFromUrl(locator).assetType;

    const id = entry.id?.toString() || toBase64(locator);
    const title = entry.title || entry.name || path.basename(locator) || "";

    return {
      id,
      locator,
      title,
      assetType,
    };
  }
}
