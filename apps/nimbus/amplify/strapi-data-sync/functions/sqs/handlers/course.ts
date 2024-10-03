import dayjs from 'dayjs';
import { EntityModel } from '../appsync-models/entity';
import { CreateEntityInput } from '../types';
import { toHTML } from '../../../../utils/html';
import { toEntityImage } from '../custom-types/entity-image';
import { toShareContent } from '../custom-types/share-content';
import { SyncHandler } from '../sync-handler';
import { CourseRelationshipsHandler } from './course-relations';
import { TagHandler } from './tag';
import { flattenKeywords } from '../utils/flatten-keywords';

export class CourseHandler extends SyncHandler {
  constructor() {
    super(EntityModel, {
      hasOne: {
        relations: {
          modelKey: 'childId',
          handler: new CourseRelationshipsHandler()
        }
      },
      manyToMany: {
        content_tags: {
          relationName: 'EntityTag',
          modelKey: 'entityId',
          targetKey: 'tagId',
          handler: new TagHandler()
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

    const rootSlugId = this.getSlugId(course);

    const chapters: Record<number, any> = {};
    const lessons: Record<number, any> = {};

    course.course_chapters?.forEach((chapter: any) => {
      chapters[chapter.id] = {
        rootSlugId,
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
              rootSlugId,
              ...chapter,
              lessons: {}
            };
          }
          chapters[chapter.id].lessons[lesson.id] = {
            rootSlugId,
            rootKeywordGroups: course.keywordGroups,
            ...lesson
          };
        } else {
          lessons[lesson.id] = {
            rootSlugId,
            rootKeywordGroups: course.keywordGroups,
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
        parentId: rootSlugId,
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
      slugId: this.getSlugId(entry),
      rootSlugId: null,
      title: entry.title,
      order: entry.order || 0,
      description: toHTML(entry.description),
      entityType: 'COURSE',
      visibility: 'PUBLIC',
      liveState: 'ON_DEMAND',
      publishAt: entry.publishedAt
        ? dayjs(entry.publishedAt).format('YYYY-MM-DD')
        : null,
      shareContent: entry.shareContent
        ? toShareContent(entry.shareContent)
        : null,
      keywords: flattenKeywords(entry.keywordGroups),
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
