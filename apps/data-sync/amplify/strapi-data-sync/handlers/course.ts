import {
  CreateMediaInput,
  ImageType,
  MediaType,
  MediaVisibility,
} from "../../../__generated__/graphql";
import { SyncHandler } from "../sync-handler";
import { ContentTagHandler } from "./content-tag";
import { CourseMediaRelationshipsHandler } from "./course-media-relationships";
import { ImageHandler } from "./image";
import { ShareHandler } from "./share";

export class CourseHandler extends SyncHandler {
  constructor() {
    super("Media", {
      hasOne: {
        shareContent: {
          targetKey: "mediaShareContentId",
          handler: new ShareHandler(),
        },
        relationships: {
          targetKey: "mediaChildRelationshipsId",
          handler: new CourseMediaRelationshipsHandler(),
        },
      },
      hasMany: {
        background: {
          modelKey: "mediaImagesId",
          handler: new ImageHandler(ImageType.BACKGROUND),
        },
        banner: {
          modelKey: "mediaImagesId",
          handler: new ImageHandler(ImageType.BANNER),
        },
      },
      manyToMany: {
        content_tags: {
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
    const course = {
      // This adds compatibility between a few fields that exists in deep level 4 but not deep level 3.
      // Weird issue from strapi 🤷️, content_tags and course_chapters exists in root level with deep 3 but not with deep 4.
      ...entry.course_lessons?.[0]?.course,
      ...entry,
    };

    const chapters: Record<number, any> = {};
    const lessons: Record<number, any> = {};

    course.course_chapters?.forEach((chapter: any) => {
      chapters[chapter.id] = {
        ...chapter,
        lessons: {},
      };
    });

    course.course_lessons?.forEach((lesson: any) => {
      const chapter = lesson.course_chapter;
      if (chapter) {
        if (!chapters[chapter.id]) {
          chapters[chapter.id] = {
            ...chapter,
            lessons: {},
          };
        }
        chapters[chapter.id].lessons[lesson.id] = lesson;
      } else {
        lessons[lesson.id] = lesson;
      }
    });

    const transformedEntry = {
      ...course,
      relationships: {
        id: `course_media_relationships#${course.id}`,
        chapters: Object.values(chapters),
        lessons: Object.values(lessons),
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
      id: `course#${entry.id}`,
      slugId: entry.titleUid,
      title: entry.title,
      description: entry.description,
      mediaType: MediaType.COURSE,
      mediaVisibility: MediaVisibility.PUBLIC,
    };
  }
}
