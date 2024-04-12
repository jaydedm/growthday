import {
  CreateMediaInput,
  ImageType,
  MediaType,
  MediaVisibility,
} from "../../../__generated__/graphql";
import { SyncHandler } from "../sync-handler";
import { AssetHandler } from "./asset";
import { ImageHandler } from "./image";

export class CourseLessonHandler extends SyncHandler {
  constructor() {
    super("Media", {
      hasMany: {
        background: {
          modelKey: "mediaImagesId",
          handler: new ImageHandler(ImageType.BACKGROUND),
        },
        thumbnail: {
          modelKey: "mediaImagesId",
          handler: new ImageHandler(ImageType.THUMBNAIL),
        },
        playbackContents: {
          modelKey: "mediaId",
          handler: new AssetHandler(),
        },
        worksheets: {
          modelKey: "mediaId",
          handler: new AssetHandler(),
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

    // Support for old audio contents array
    if (entry.audioContents?.length) {
      entry.audioContents.forEach((audioContent: any) => {
        if (!fileExists(audioContent.url)) {
          playbackContents.push(audioContent);
        }
      });
    }

    // Support for old mp3Content
    if (entry.mp3Content && !fileExists(entry.mp3Content.url)) {
      playbackContents.push(entry.mp3Content);
    }

    // Support for old mp3Link
    if (entry.mp3Link && !fileExists(entry.mp3Link)) {
      playbackContents.push({
        url: entry.mp3Link,
      });
    }

    const worksheets: any[] = [...(entry.worksheets || [])];

    // Backward compatibility
    if (
      entry.worksheetContents &&
      !worksheets.some(
        (worksheet) => worksheet.url === entry.worksheetContents.url,
      )
    ) {
      worksheets.push(entry.worksheetContents);
    }

    const transformedEntry = {
      ...entry,
      thumbnail: entry.media?.cover,
      playbackContents,
      worksheets,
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
      id: `course_lesson#${entry.id}`,
      slugId: entry.titleUid,
      title: entry.title,
      description: entry.description,
      subtitle: entry.subtitle,
      mediaType: MediaType.COURSE_LESSON,
      mediaVisibility: MediaVisibility.PUBLIC,
    };
  }
}
