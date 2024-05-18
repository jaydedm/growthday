import {
  CreateEntityInput,
  EntityImageType,
  EntityType,
  EntityVisibility,
} from "../../../__generated__/graphql";
import { toMarkdown } from "../../utils/markdown";
import { toEntityImage } from "../custom-types/entity-image";
import { toShareContent } from "../custom-types/share-content";
import { SyncHandler } from "../sync-handler";
import { AssetHandler } from "./asset";
import { TagHandler } from "./tag";

export class ReplayHandler extends SyncHandler {
  constructor() {
    super(
      "Entity",
      {
        hasMany: {
          assets: {
            modelKey: "entityId",
            handler: new AssetHandler(),
          },
          worksheetContents: {
            modelKey: "entityId",
            handler: new AssetHandler(),
          },
        },
        manyToMany: {
          tags: {
            relationName: "EntityTag",
            modelKey: "entityId",
            targetKey: "tagId",
            handler: new TagHandler(),
          },
        },
      },
      "slugId",
    );
  }

  getSlugId(entry: any) {
    return entry.nameUid;
  }

  transformRawEntry(entry: any): any {
    super.transformRawEntry(entry);
    const assets: any[] = [];
    const slugId = this.getSlugId(entry);

    const fileExists = (inputUrl: string) =>
      assets.some((content) => content.url === inputUrl);

    // Support for wistia id
    if (entry.media?.wistiaId) {
      assets.push({
        wistiaId: entry.media.wistiaId,
        parentId: slugId,
      });
    }

    // Support for vimeo id
    if (entry.media?.vimeoId) {
      assets.push({
        vimeoId: entry.media.vimeoId,
        parentId: slugId,
      });
    }

    // Support for uploaded audio files
    if (entry.media?.file) {
      assets.push({ ...entry.media.file, parentId: slugId });
    }

    // Support for external mp3 or video links
    if (entry.media?.url && !fileExists(entry.media.url)) {
      assets.push({
        url: entry.media.url,
        parentId: slugId,
      });
    }

    // Support for old wistiaId
    if (
      entry.wistiaId &&
      !assets.some((content) => content.wistiaId === entry.wistiaId)
    ) {
      assets.push({
        wistiaId: entry.wistiaId,
        parentId: slugId,
      });
    }

    const contentTags = [
      entry.guestName,
      entry.topic,
      entry.author,
      entry.instructor,
      entry.authorProfile?.name,
    ].filter(Boolean);

    // make unique using Set
    const tags = [...new Set(contentTags)].map((tag) => ({
      id: tag,
      name: tag,
    }));

    const transformedEntry = {
      ...entry,
      assets,
      tags,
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
      title: entry.name,
      order: entry.order || 0,
      description: toMarkdown(entry.description),
      type: EntityType.REPLAY,
      visibility: entry.retired
        ? EntityVisibility.PRIVATE
        : entry.unlisted
          ? EntityVisibility.UNLISTED
          : EntityVisibility.PUBLIC,
      shareContent: entry.shareContent
        ? toShareContent(entry.shareContent)
        : null,
      images: [
        ...(entry.background
          ? [toEntityImage(entry.background, EntityImageType.BACKGROUND)]
          : []),
        ...(entry.verticalThumbnail
          ? [toEntityImage(entry.verticalThumbnail, EntityImageType.PORTRAIT)]
          : []),
        ...(entry.dashboardThumbnail
          ? [toEntityImage(entry.dashboardThumbnail, EntityImageType.LANDSCAPE)]
          : []),
        ...(entry.thumbnail
          ? [toEntityImage(entry.thumbnail, EntityImageType.THUMBNAIL)]
          : []),
        ...(entry.media?.cover || entry.thumbnail
          ? [
              toEntityImage(
                entry.media?.cover || entry.thumbnail,
                EntityImageType.THUMBNAIL,
              ),
            ]
          : []),
      ],
    };
  }
}
