import slugify from "slugify";
import {
  CreateEntityInput,
  EntityType,
  EntityVisibility,
} from "../../../__generated__/graphql";
import { toMarkdown } from "../../utils/markdown";
import { SyncHandler } from "../sync-handler";
import { CourseLessonHandler } from "./course-lesson";

export class CourseChapterHandler extends SyncHandler {
  constructor() {
    super("Entity", {
      hasMany: {
        lessons: {
          modelKey: "entityChildrenId",
          handler: new CourseLessonHandler(),
        },
      },
    });
  }

  transform(entry: any): CreateEntityInput {
    super.transform(entry);
    return {
      id: `course_chapter#${entry.id}`,
      slugId: slugify(entry.name),
      title: entry.name,
      order: entry.order || 0,
      description: toMarkdown(entry.description),
      entityType: EntityType.COURSE_CHAPTER,
      entityVisibility: EntityVisibility.PUBLIC,
    };
  }
}
