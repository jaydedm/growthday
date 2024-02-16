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

    const locator = entry.locator || entry.url;

    const entryType = entry.mime || entry.type;

    const assetType = entryType
      ? getAssetTypeFromType(entryType.toLowerCase())
      : getAssetTypeFromUrl(locator).assetType;

    const id = entry.id?.toString() || this.toBase64(locator);
    const title = entry.title || entry.name || "";

    return {
      id,
      locator,
      title,
      assetType,
      mediaPlaybackContentMediaType: entry.mediaType,
      mediaPlaybackContentSlugId: entry.slugId,
    };
  }

  get querySelectionSet() {
    const selectionSet = super.querySelectionSet;
    return [
      selectionSet,
      "mediaPlaybackContentMediaType",
      "mediaPlaybackContentSlugId",
    ].join("\n");
  }
}
