import dayjs from 'dayjs';
import { v5 as uuidV5 } from 'uuid';
import { EntityModel } from '../appsync-models/entity';
import { CreateEntityInput } from '../types';
import { toHTML } from '../../../../utils/html';
import { UUID_NAMESPACE } from '../utils/uuid-namespace';
import { SyncHandler } from '../sync-handler';
import { CourseChapterRelationshipsHandler } from './course-chapter-relations';

export class CourseChapterHandler extends SyncHandler {
  constructor() {
    super(EntityModel, {
      hasOne: {
        relations: {
          modelKey: 'childId',
          handler: new CourseChapterRelationshipsHandler()
        }
      }
    });
  }

  getSlugId(entry: any) {
    return uuidV5(entry.rootEntityId + entry.name, UUID_NAMESPACE);
  }

  transformRawEntry(entry: any): any {
    super.transform(entry);

    return {
      ...entry,
      relations: {
        parentId: this.getSlugId(entry),
        lessons: Object.values(entry.lessons)
      }
    };
  }

  transform(entry: any): CreateEntityInput {
    super.transform(entry);
    return {
      id: this.getSlugId(entry),
      rootEntityId: entry.rootEntityId,
      title: entry.name,
      order: entry.order || 0,
      description: toHTML(entry.description),
      entityType: 'COURSE_CHAPTER',
      visibility: 'PUBLIC',
      liveState: 'ON_DEMAND',
      publishAt: dayjs().format('YYYY-MM-DD')
    };
  }
}
