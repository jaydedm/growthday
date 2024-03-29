import { CreateMediaRelationshipsInput } from "../../../__generated__/graphql";
import { SyncHandler } from "../sync-handler";
import { CourseChapterHandler } from "./course-chapter";
import { CourseLessonHandler } from "./course-lesson";

export class CourseMediaRelationshipsHandler extends SyncHandler {
  constructor() {
    super("MediaRelationships", {
      hasMany: {
        chapters: {
          modelKey: "mediaRelationshipsMediasId",
          handler: new CourseChapterHandler(),
        },
        lessons: {
          modelKey: "mediaRelationshipsMediasId",
          handler: new CourseLessonHandler(),
        },
      },
    });
  }

  transform(entry: any): CreateMediaRelationshipsInput {
    super.transform(entry);
    return {
      id: entry.id,
    };
  }
}
