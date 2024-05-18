import path from "path";
import { v5 as uuidV5 } from "uuid";
import {
  CreateEntityInput,
  EntityType,
  EntityVisibility,
} from "../../../__generated__/graphql";
import { toMarkdown } from "../../utils/markdown";
import { UUID_NAMESPACE } from "../../utils/uuid-namespace";
import { toShareContent } from "../custom-types/share-content";
import { SyncHandler } from "../sync-handler";
import { AssetHandler } from "./asset";

export class DailyFireHandler extends SyncHandler {
  constructor() {
    super(
      "Entity",
      {
        hasMany: {
          asset: {
            modelKey: "entityId",
            handler: new AssetHandler(),
          },
        },
      },
      "slugId",
    );
  }

  getSlugId(entry: any) {
    return uuidV5(EntityType.DAILYFIRE + entry.publish_at, UUID_NAMESPACE);
  }

  transformRawEntry(entry: any): any {
    super.transformRawEntry(entry);
    const slugId = this.getSlugId(entry);
    let asset = entry?.audioContent;
    if (!asset) {
      const url = entry?.audioLink?.trim();
      if (url) {
        const name = path.basename(url);
        asset = {
          url,
          name,
        };
      }
    }
    if (asset) {
      asset["parentId"] = slugId;
    }
    const transformedEntry = {
      ...entry,
      asset,
    };
    console.log(
      `[transformedEntry ${this.modelName}] Transformed Entry `,
      JSON.stringify(transformedEntry, null, 2),
    );
    return transformedEntry;
  }

  transform(entry: any): CreateEntityInput {
    super.transform(entry);

    return {
      slugId: this.getSlugId(entry),
      title: entry.title,
      order: entry.order || 0,
      description: toMarkdown(entry.subTitle),
      type: EntityType.DAILYFIRE,
      visibility: EntityVisibility.PUBLIC,
      publishAt: entry.publish_at,
      shareContent: entry.shareContent
        ? toShareContent(entry.shareContent)
        : null,
    };
  }
}
