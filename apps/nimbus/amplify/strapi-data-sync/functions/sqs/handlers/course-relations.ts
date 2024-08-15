import { EntityRelationsModel } from '../appsync-models/entity';
import { CreateEntityRelationsInput } from '../types';
import { UUID_NAMESPACE } from '../utils/uuid-namespace';
import { SyncHandler } from '../sync-handler';
import { CourseChapterHandler } from './course-chapter';
import { CourseLessonHandler } from './course-lesson';
import { v5 as uuidV5 } from 'uuid';

export class CourseRelationshipsHandler extends SyncHandler {
  constructor() {
    super(EntityRelationsModel, {
      hasMany: {
        chapters: {
          modelKey: 'parentId',
          handler: new CourseChapterHandler()
        },
        lessons: {
          modelKey: 'parentId',
          handler: new CourseLessonHandler()
        }
      }
    });
  }

  getId(entry: any) {
    return uuidV5(entry.parentId, UUID_NAMESPACE);
  }

  transform(
    entry: any
  ): Omit<CreateEntityRelationsInput, 'parentId' | 'childId'> {
    super.transform(entry);
    return {
      id: this.getId(entry)
    };
  }
}
