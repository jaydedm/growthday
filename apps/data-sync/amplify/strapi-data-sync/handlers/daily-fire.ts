import path from "path";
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

export class DailyFireHandler extends SyncHandler {
  constructor() {
    super("Entity", {
      hasOne: {
        shareContent: {
          targetKey: "entityShareContentId",
          handler: new ShareHandler(),
        },
      },
      hasMany: {
        audioContent: {
          modelKey: "entityId",
          handler: new AssetHandler(),
        },
      },
    });
  }

  transformRawEntry(entry: any): any {
    super.transformRawEntry(entry);
    let audioContent = entry?.audioContent;
    if (!audioContent) {
      const url = entry?.audioLink?.trim();
      if (url) {
        const name = path.basename(url);
        audioContent = {
          url,
          name,
        };
      }
    }
    const transformedEntry = {
      ...entry,
      audioContent,
    };
    console.log(
      `[transformedEntry ${this.modelName}] Transformed Entry `,
      transformedEntry,
    );
    return transformedEntry;
  }

  transform(entry: any): CreateEntityInput {
    super.transform(entry);
    return {
      id: `dailyfire#${entry.publish_at}`,
      slugId: slugify(entry.title),
      entityType: EntityType.DAILYFIRE,
      title: entry.title,
      order: entry.order || 0,
      description: toMarkdown(entry.subTitle),
      publishAt: entry.publish_at,
      entityVisibility: EntityVisibility.PUBLIC,
    };
  }
}
