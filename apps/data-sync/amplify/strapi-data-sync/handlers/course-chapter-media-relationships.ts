import { CreateMediaRelationshipsInput } from "../../../__generated__/graphql";
import { SyncHandler } from "../sync-handler";
import { CourseLessonHandler } from "./course-lesson";

export class CourseChapterMediaRelationshipsHandler extends SyncHandler {
  constructor() {
    super("MediaRelationships", {
      hasMany: {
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
