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

  // TODO: Asset handler for audio content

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
