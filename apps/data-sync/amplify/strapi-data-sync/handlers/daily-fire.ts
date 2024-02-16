import { SyncHandler } from "../sync-handler";
import { AssetHandler } from "./asset";
import { ShareHandler } from "./share";

export class DailyFireHandler extends SyncHandler {
  constructor() {
    super("Media", {
      primaryKey: {
        slugId: "String",
        mediaType: "String",
      },
      relationships: {
        shareContent: {
          targetKey: "mediaShareContentId",
          relatedHandler: new ShareHandler(),
        },
      },
    });
  }

  async processManyRelationShips(entry: any, response: any) {
    const asset =
      entry.audioContent ||
      (entry.audioLink ? { url: entry.audioLink } : undefined);

    if (asset) {
      const assetHandler = new AssetHandler();
      asset["mediaType"] = response.mediaType;
      asset["slugId"] = response.slugId;
      await assetHandler.handleUpsert(asset);
    }
  }

  async afterUpsert(entry: any, finalEntry: any, response: any): Promise<void> {
    await super.afterUpsert(entry, finalEntry, response);
    await this.processManyRelationShips(entry, response);
  }

  // TODO: Asset handler deletion

  transformEntry(entry: any): any {
    super.transformEntry(entry);
    return {
      slugId: entry.publish_at,
      mediaType: "DAILYFIRE",
      title: entry.title,
      subtitle: entry.subTitle,
      publishAt: entry.publish_at,
      mediaVisibility: "PUBLIC",
    };
  }
}
