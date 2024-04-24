import {
  CreateEntityInput,
  ImageType,
  EntityType,
  EntityVisibility,
} from "../../../__generated__/graphql";
import { nhm } from "../../utils/nhm";
import { SyncHandler } from "../sync-handler";
import { ContentTagHandler } from "./content-tag";
import { CourseChapterHandler } from "./course-chapter";
import { CourseLessonHandler } from "./course-lesson";
import { ImageHandler } from "./image";
import { ShareHandler } from "./share";

export class CourseHandler extends SyncHandler {
  constructor() {
    super("Entity", {
      hasOne: {
        shareContent: {
          targetKey: "entityShareContentId",
          handler: new ShareHandler(),
        },
      },
      hasMany: {
        chapters: {
          modelKey: "entityChildrenId",
          handler: new CourseChapterHandler(),
        },
        lessons: {
          modelKey: "entityChildrenId",
          handler: new CourseLessonHandler(),
        },
        background: {
          modelKey: "entityImagesId",
          handler: new ImageHandler(ImageType.BACKGROUND),
        },
        banner: {
          modelKey: "entityImagesId",
          handler: new ImageHandler(ImageType.BANNER),
        },
      },
      manyToMany: {
        content_tags: {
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
      chapters: Object.values(chapters)
        .map((chapter) => ({
          ...chapter,
          lessons: Object.values(chapter.lessons).sort(
            (a1: any, b1: any) => a1.order - b1.order,
          ),
        }))
        .sort((a2, b2) => a2.order - b2.order),
      lessons: Object.values(lessons).sort((a3, b3) => a3.order - b3.order),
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
      id: `course#${entry.id}`,
      slugId: entry.titleUid,
      title: entry.title,
      description: nhm.translate(entry.description || ""),
      entityType: EntityType.COURSE,
      entityVisibility: EntityVisibility.PUBLIC,
    };
  }
}
