import {
  CreateMediaInput,
  ImageType,
  MediaType,
  MediaVisibility,
} from "../../../__generated__/graphql";
import { toBase64 } from "../../utils/to-base64";
import { SyncHandler } from "../sync-handler";
import { AssetHandler } from "./asset";
import { ContentTagHandler } from "./content-tag";
import { ImageHandler } from "./image";

export class ReplayHandler extends SyncHandler {
  constructor() {
    super("Media", {
      hasMany: {
        background: {
          modelKey: "mediaImagesId",
          handler: new ImageHandler(ImageType.BACKGROUND),
        },
        verticalThumbnail: {
          modelKey: "mediaImagesId",
          handler: new ImageHandler(ImageType.PORTRAIT),
        },
        dashboardThumbnail: {
          modelKey: "mediaImagesId",
          handler: new ImageHandler(ImageType.LANDSCAPE),
        },
        thumbnail: {
          modelKey: "mediaImagesId",
          handler: new ImageHandler(ImageType.THUMBNAIL),
        },
        playbackContents: {
          modelKey: "mediaId",
          handler: new AssetHandler(),
        },
        worksheetContents: {
          modelKey: "mediaId",
          handler: new AssetHandler(),
        },
      },
      manyToMany: {
        contentTags: {
          relationName: "MediaContentTag",
          modelKey: "mediaId",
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

  transform(entry: any): CreateMediaInput {
    super.transform(entry);
    return {
      id: `replay#${entry.id}`,
      slugId: entry.nameUid,
      title: entry.name,
      description: entry.description,
      subtitle: entry.subtitle,
      mediaType: MediaType.REPLAY,
      mediaVisibility: entry.retired
        ? MediaVisibility.PRIVATE
        : entry.unlisted
          ? MediaVisibility.UNLISTED
          : MediaVisibility.PUBLIC,
    };
  }
}
