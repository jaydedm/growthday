import {
  CreateEntityInput,
  EntityType,
  EntityVisibility,
  ImageType,
} from "../../../__generated__/graphql";
import { toMarkdown } from "../../utils/markdown";
import { SyncHandler } from "../sync-handler";
import { AssetHandler } from "./asset";
import { ImageHandler } from "./image";

export class CourseLessonHandler extends SyncHandler {
  constructor() {
    super("Entity", {
      hasMany: {
        background: {
          modelKey: "entityImagesId",
          handler: new ImageHandler(ImageType.BACKGROUND),
        },
        thumbnail: {
          modelKey: "entityImagesId",
          handler: new ImageHandler(ImageType.THUMBNAIL),
        },
        playbackContents: {
          modelKey: "entityId",
          handler: new AssetHandler(),
        },
        worksheets: {
          modelKey: "entityId",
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

  transform(entry: any): CreateEntityInput {
    super.transform(entry);
    return {
      id: `course_lesson#${entry.id}`,
      slugId: entry.titleUid,
      title: entry.title,
      order: entry.order || 0,
      description: toMarkdown(entry.description),
      entityType: EntityType.COURSE_LESSON,
      entityVisibility: EntityVisibility.PUBLIC,
    };
  }
}
