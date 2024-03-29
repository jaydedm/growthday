import slugify from "slugify";
import {
  CreateMediaInput,
  MediaType,
  MediaVisibility,
} from "../../../__generated__/graphql";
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

  transform(entry: any): CreateMediaInput {
    super.transform(entry);
    return {
      id: `featured_video#${entry.publish_at}`,
      slugId: slugify(entry.title),
      mediaType: MediaType.FEATURED_VIDEO,
      title: entry.title,
      description: entry.description,
      publishAt: entry.publish_at,
      mediaVisibility: MediaVisibility.PUBLIC,
    };
  }
}
