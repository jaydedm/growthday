import { v5 as uuidV5 } from "uuid";
import {
  CreateEntityInput,
  EntityType,
  EntityVisibility,
} from "../../../__generated__/graphql";
import { toMarkdown } from "../../utils/markdown";
import { UUID_NAMESPACE } from "../../utils/uuid-namespace";
import { SyncHandler } from "../sync-handler";
import { CourseChapterRelationshipsHandler } from "./course-chapter-relations";

export class CourseChapterHandler extends SyncHandler {
  constructor() {
    super(
      "Entity",
      {
        hasOne: {
          relations: {
            modelKey: "childId",
            handler: new CourseChapterRelationshipsHandler(),
          },
        },
      },
      "slugId",
    );
  }

  getSlugId(entry: any) {
    return uuidV5(entry.rootSlugId + entry.name, UUID_NAMESPACE);
  }

  transformRawEntry(entry: any): any {
    super.transform(entry);

    return {
      ...entry,
      relations: {
        parentId: this.getSlugId(entry),
        lessons: Object.values(entry.lessons),
      },
    };
  }

  transform(entry: any): CreateEntityInput {
    super.transform(entry);
    return {
      slugId: this.getSlugId(entry),
      rootSlugId: entry.rootSlugId,
      title: entry.name,
      order: entry.order || 0,
      description: toMarkdown(entry.description),
      type: EntityType.COURSE_CHAPTER,
      visibility: EntityVisibility.PUBLIC,
    };
  }
}
