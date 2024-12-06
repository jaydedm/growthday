import dayjs from 'dayjs';
import { toHTML } from '../../../../utils/html';
import { EntityModel } from '../appsync-models/entity';
import { toEntityImage } from '../custom-types/entity-image';
import { toRequiredEntitlements } from '../custom-types/required-entitlements';
import { toShareContent } from '../custom-types/share-content';
import { SyncHandler } from '../sync-handler';
import { CreateEntityInput } from '../types';
import { flattenTags } from '../utils/flatten-tags';
import { CourseRelationshipsHandler } from './course-relations';

export class CourseHandler extends SyncHandler {
  constructor() {
    super(EntityModel, {
      hasOne: {
        relations: {
          modelKey: 'childId',
          handler: new CourseRelationshipsHandler()
        }
      }
    });
  }

  getSlugId(entry: any) {
    return entry.titleUid;
  }

  transformRawEntry(entry: any): any {
    super.transformRawEntry(entry);
    const course = {
      // This adds compatibility between a few fields that exists in deep level 4 but not deep level 3.
      // Weird issue from strapi 🤷️, content_tags and course_chapters exists in root level with deep 3 but not with deep 4.
      ...entry.course_lessons?.[0]?.course,
      ...entry
    };

    const rootEntityId = this.getSlugId(course);

    const chapters: Record<number, any> = {};
    const lessons: Record<number, any> = {};

    course.course_chapters?.forEach((chapter: any) => {
      chapters[chapter.id] = {
        rootEntityId,
        ...chapter,
        lessons: {}
      };
    });

    course.course_lessons?.forEach((lesson: any) => {
      // filter out only published lessons
      if (lesson.publishedAt) {
        const chapter = lesson.course_chapter;
        if (chapter) {
          if (!chapters[chapter.id]) {
            chapters[chapter.id] = {
              rootEntityId,
              ...chapter,
              lessons: {}
            };
          }
          chapters[chapter.id].lessons[lesson.id] = {
            rootEntityId,
            rootKeywordGroups: course.keywordGroups,
            ...lesson
          };
        } else {
          lessons[lesson.id] = {
            rootEntityId,
            rootKeywordGroups: course.keywordGroups,
            requiredEntitlements: toRequiredEntitlements(course.entitlement),
            enforceEntitlementsAt: course.entitlement?.enforceEntitlementsAt,
            ...lesson
          };
        }
      }
    });

    delete course.course_chapters;
    delete course.course_lessons;

    const transformedEntry = {
      ...course,
      relations: {
        parentId: rootEntityId,
        chapters: Object.values(chapters),
        lessons: Object.values(lessons)
      }
    };
    console.log(
      `[transformedEntry ${this.modelName}] Transformed Entry `,
      JSON.stringify(transformedEntry, null, 2)
    );
    return transformedEntry;
  }

  transform(entry: any): CreateEntityInput {
    super.transform(entry);

    return {
      id: this.getSlugId(entry),
      rootEntityId: null,
      title: entry.title,
      order: entry.order || 0,
      description: toHTML(entry.description),
      entityType: 'COURSE',
      visibility: 'PUBLIC',
      liveState: 'ON_DEMAND',
      requiredEntitlements: toRequiredEntitlements(entry.entitlement),
      enforceEntitlementsAt: entry.entitlement?.enforceEntitlementsAt,
      publishAt: entry.publishedAt
        ? dayjs(entry.publishedAt).format('YYYY-MM-DD')
        : null,
      shareContent: entry.shareContent
        ? toShareContent(entry.shareContent)
        : null,
      tags: flattenTags(entry.content_tags),
      images: [
        ...(entry.background
          ? [toEntityImage(entry.background, 'BACKGROUND')]
          : []),
        ...(entry.banner?.header
          ? [toEntityImage(entry.banner.header, 'BANNER')]
          : [])
      ]
    };
  }
}
