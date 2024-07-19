import dayjs from 'dayjs';
import { v5 as uuidV5 } from 'uuid';
import { CreateEntityInput } from '../types';
import { toHTML } from '../../../../utils/html';
import { UUID_NAMESPACE } from '../utils/uuid-namespace';
import { SyncHandler } from '../sync-handler';
import { CourseChapterRelationshipsHandler } from './course-chapter-relations';

export class CourseChapterHandler extends SyncHandler {
  constructor() {
    super(
      'Entity',
      {
        hasOne: {
          relations: {
            modelKey: 'childId',
            handler: new CourseChapterRelationshipsHandler()
          }
        }
      },
      'slugId'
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
        lessons: Object.values(entry.lessons)
      }
    };
  }

  transform(entry: any): CreateEntityInput {
    super.transform(entry);
    return {
      slugId: this.getSlugId(entry),
      rootSlugId: entry.rootSlugId,
      title: entry.name,
      order: entry.order || 0,
      description: toHTML(entry.description),
      entityType: 'COURSE_CHAPTER',
      visibility: 'PUBLIC',
      liveState: 'ON_DEMAND',
      publishAt: entry.publishedAt
        ? dayjs(entry.publishedAt).format('YYYY-MM-DD')
        : null
    };
  }
}
