import { v5 as uuidV5 } from "uuid";
import path from "path";
import { AssetType, CreateAssetInput } from "../../../__generated__/graphql";
import {
  getAssetTypeFromType,
  getAssetTypeFromUrl,
} from "../../utils/get-asset-type";
import { UUID_NAMESPACE } from "../../utils/uuid-namespace";
import { SyncHandler } from "../sync-handler";

export class AssetHandler extends SyncHandler {
  constructor() {
    super("Asset");
  }

  transform(entry: any): Omit<CreateAssetInput, "entityId"> {
    super.transform(entry);
    let locator = entry.url;
    let entryType = entry.mime || entry.type;

    if (entry.url) {
      locator = entry.url;
    } else if (entry.wistiaId) {
      locator = entry.wistiaId;
      entryType = AssetType.WISTIA_ID;
    } else if (entry.vimeoId) {
      locator = entry.vimeoId;
      entryType = AssetType.VIMEO_ID;
    } else if (entry.file) {
      locator = entry.file.url;
      entryType = entry.file?.mime || entry.file?.type;
    }

    const type = (
      entryType
        ? getAssetTypeFromType(entryType.toLowerCase())
        : getAssetTypeFromUrl(locator).assetType
    )!;

    const fileName = path.basename(locator);
    const title = entry.title || entry.name || fileName || "";

    return {
      id: uuidV5(entry.parentId + locator + type, UUID_NAMESPACE),
      locator,
      title,
      type,
    };
  }
}
