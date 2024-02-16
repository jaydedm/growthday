import {
  getAssetTypeFromType,
  getAssetTypeFromUrl,
} from "../../utils/get-asset-type";
import { SyncHandler } from "../sync-handler";

export class AssetHandler extends SyncHandler {
  constructor() {
    super("Asset");
  }

  toBase64(input: string) {
    return Buffer.from(input).toString("base64");
  }

  transformEntry(entry: any): any {
    super.transformEntry(entry);

    if (typeof entry === "string") {
      const { locator, assetType } = getAssetTypeFromUrl(entry);
      return {
        id: this.toBase64(entry),
        locator,
        assetType,
      };
    }

    let assetType = getAssetTypeFromType(
      (entry.mime || entry.type)?.toLowerCase(),
    );

    const locator = entry.locator || entry.url;

    if (assetType === "UNKNOWN") {
      assetType = getAssetTypeFromUrl(locator).assetType;
    }

    const id = entry.id?.toString() || this.toBase64(locator);
    const title = entry.title || entry.name || "";

    return {
      id,
      locator,
      title,
      assetType,
    };
  }
}
