import { SyncHandler } from "../sync-handler";
import { AssetHandler } from "./asset";
import { ShareHandler } from "./share";

export class FeaturedVideoHandler extends SyncHandler {
  constructor() {
    super("Media", {
      hasOne: {
        shareContent: {
          targetKey: "mediaShareContentId",
          handler: new ShareHandler(),
        },
      },
      hasMany: {
        media: {
          modelKey: "mediaId",
          handler: new AssetHandler(),
        },
      },
    });
  }

  transform(entry: any): any {
    super.transform(entry);
    return {
      id: `featured_video#${entry.publish_at}`,
      slugId: entry.publish_at,
      mediaType: "FEATURED_VIDEO",
      title: entry.title,
      description: entry.description,
      publishAt: entry.publish_at,
      mediaVisibility: "PUBLIC",
    };
  }
}
