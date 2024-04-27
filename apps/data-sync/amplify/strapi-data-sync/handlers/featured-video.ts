import slugify from "slugify";
import {
  CreateEntityInput,
  EntityType,
  EntityVisibility,
} from "../../../__generated__/graphql";
import { toMarkdown } from "../../utils/markdown";
import { SyncHandler } from "../sync-handler";
import { AssetHandler } from "./asset";
import { ShareHandler } from "./share";

export class FeaturedVideoHandler extends SyncHandler {
  constructor() {
    super("Entity", {
      hasOne: {
        shareContent: {
          targetKey: "entityShareContentId",
          handler: new ShareHandler(),
        },
      },
      hasMany: {
        media: {
          modelKey: "entityId",
          handler: new AssetHandler(),
        },
      },
    });
  }

  transform(entry: any): CreateEntityInput {
    super.transform(entry);
    return {
      id: `featured_video#${entry.publish_at}`,
      slugId: slugify(entry.title),
      entityType: EntityType.FEATURED_VIDEO,
      title: entry.title,
      order: entry.order || 0,
      description: toMarkdown(entry.description),
      publishAt: entry.publish_at,
      entityVisibility: EntityVisibility.PUBLIC,
    };
  }
}
