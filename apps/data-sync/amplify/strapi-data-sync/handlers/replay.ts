import {
  CreateEntityInput,
  ImageType,
  EntityType,
  EntityVisibility,
} from "../../../__generated__/graphql";
import { toMarkdown } from "../../utils/markdown";
import { toBase64 } from "../../utils/to-base64";
import { SyncHandler } from "../sync-handler";
import { AssetHandler } from "./asset";
import { ContentTagHandler } from "./content-tag";
import { ImageHandler } from "./image";

export class ReplayHandler extends SyncHandler {
  constructor() {
    super("Entity", {
      hasMany: {
        background: {
          modelKey: "entityImagesId",
          handler: new ImageHandler(ImageType.BACKGROUND),
        },
        verticalThumbnail: {
          modelKey: "entityImagesId",
          handler: new ImageHandler(ImageType.PORTRAIT),
        },
        dashboardThumbnail: {
          modelKey: "entityImagesId",
          handler: new ImageHandler(ImageType.LANDSCAPE),
        },
        thumbnail: {
          modelKey: "entityImagesId",
          handler: new ImageHandler(ImageType.THUMBNAIL),
        },
        playbackContents: {
          modelKey: "entityId",
          handler: new AssetHandler(),
        },
        worksheetContents: {
          modelKey: "entityId",
          handler: new AssetHandler(),
        },
      },
      manyToMany: {
        contentTags: {
          relationName: "EntityContentTag",
          modelKey: "entityId",
          targetKey: "contentTagId",
          handler: new ContentTagHandler(),
        },
      },
    });
  }

  transformRawEntry(entry: any): any {
    super.transformRawEntry(entry);
    const playbackContents: any[] = [];

    const fileExists = (inputUrl: string) =>
      playbackContents.some((content) => content.url === inputUrl);

    // Support for wistia id
    if (entry.media?.wistiaId) {
      playbackContents.push({
        wistiaId: entry.media.wistiaId,
      });
    }

    // Support for vimeo id
    if (entry.media?.vimeoId) {
      playbackContents.push({
        vimeoId: entry.media.vimeoId,
      });
    }

    // Support for uploaded audio files
    if (entry.media?.file) {
      playbackContents.push(entry.media.file);
    }

    // Support for external mp3 or video links
    if (entry.media?.url && !fileExists(entry.media.url)) {
      playbackContents.push({
        url: entry.media.url,
      });
    }

    // Support for old wistiaId
    if (
      entry.wistiaId &&
      !playbackContents.some((content) => content.wistiaId === entry.wistiaId)
    ) {
      playbackContents.push({
        wistiaId: entry.wistiaId,
      });
    }

    const tags = [
      entry.guestName,
      entry.topic,
      entry.author,
      entry.instructor,
      entry.authorProfile?.name,
    ].filter(Boolean);

    // make unique using Set
    const contentTags = [...new Set(tags)].map((tag) => ({
      id: toBase64(tag),
      name: tag,
    }));

    const transformedEntry = {
      ...entry,
      thumbnail: entry.media?.cover || entry.thumbnail,
      playbackContents,
      contentTags,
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
      id: `replay#${entry.id}`,
      slugId: entry.nameUid,
      title: entry.name,
      order: entry.order || 0,
      description: toMarkdown(entry.description),
      entityType: EntityType.REPLAY,
      entityVisibility: entry.retired
        ? EntityVisibility.PRIVATE
        : entry.unlisted
          ? EntityVisibility.UNLISTED
          : EntityVisibility.PUBLIC,
    };
  }
}
