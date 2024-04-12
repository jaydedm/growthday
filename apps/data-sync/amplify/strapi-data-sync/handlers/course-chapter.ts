import slugify from "slugify";
import {
  CreateMediaInput,
  MediaType,
  MediaVisibility,
} from "../../../__generated__/graphql";
import { SyncHandler } from "../sync-handler";
import { CourseChapterMediaRelationshipsHandler } from "./course-chapter-media-relationships";

export class CourseChapterHandler extends SyncHandler {
  constructor() {
    super("Media", {
      hasOne: {
        relationships: {
          targetKey: "mediaChildRelationshipsId",
          handler: new CourseChapterMediaRelationshipsHandler(),
        },
      },
    });
  }

  transformRawEntry(entry: any): any {
    super.transformRawEntry(entry);

    const transformedEntry = {
      ...entry,
      relationships: {
        id: `course_chapter_media_relationships#${entry.id}`,
        lessons: Object.values(entry.lessons),
      },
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
      id: `course_chapter#${entry.id}`,
      slugId: slugify(entry.name),
      title: entry.name,
      description: entry.description,
      mediaType: MediaType.COURSE_CHAPTER,
      mediaVisibility: MediaVisibility.PUBLIC,
    };
  }
}
