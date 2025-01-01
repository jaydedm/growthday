import { EntityType } from '@/__generated__/API';
import { getParentEntity } from '@/api/entities/get-server';

import { EntityItem } from '@/api/entities/types';
import { DrawerLayout } from '@/components/layouts/drawer-layout';
import { getServerQueryClient } from '@/libs/react-query/server';
import { PageProps } from '@/types';
import { filterEntityRelationship } from '@/utils/filter-entity-relationship';
import { generateEntityMetadata } from '@/utils/generate-entity-metadata';
import { Trans } from '@lingui/macro';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import type { Metadata } from 'next';
import { notFound, redirect, RedirectType } from 'next/navigation';
import { EntitySidebar } from '../../components/entities/entity-sidebar';
import { EntityView } from '../../components/entities/entity-view';
import { getRecentlyPlayed } from '@/api/recently-played/get-server';
import { getLastRecentlyPlayedChild } from '../../utils/recently-played-utils';

async function getCourseAndLesson(
  courseSlugId: string,
  courseLessonSlugId?: string
) {
  const [course, recentEntities] = await Promise.all([
    getParentEntity({ id: courseSlugId }),
    // only fetch if course lesson id is not in the url
    !courseLessonSlugId ? getRecentlyPlayed({ entityId: courseSlugId }) : Promise.resolve()
  ]);

  let lesson: EntityItem | undefined;

  if (course) {
    if (!courseLessonSlugId) {
      if (recentEntities) {
        const mostRecentlyPlayedLesson = getLastRecentlyPlayedChild(recentEntities);
        if (mostRecentlyPlayedLesson?.entityId) {
          lesson = filterEntityRelationship(course, {
            entityType: EntityType.COURSE_LESSON,
            slugId: mostRecentlyPlayedLesson?.entityId
          })?.[0]
        }
      }
    } else {
      lesson = filterEntityRelationship(course, {
        entityType: EntityType.COURSE_LESSON,
        slugId: courseLessonSlugId
      })?.[0]
    }

    if (!lesson) {
      lesson = filterEntityRelationship(course, {
        entityType: EntityType.COURSE_LESSON
      })?.[0]
    }
  }

  return {
    course,
    lesson
  };
}

export async function generateMetadata(
  props: PageProps<{ slug: [string, string | undefined] }>
): Promise<Metadata> {
  const [courseSlugId, courseLessonSlugId] = props.params.slug;
  const { course, lesson } = await getCourseAndLesson(
    courseSlugId,
    courseLessonSlugId
  );
  const entity = lesson || course;
  if (entity) {
    return generateEntityMetadata(entity);
  }
  return {};
}

export default async function CoursePage(
  props: PageProps<{ slug: [string, string | undefined] }>
) {
  const [courseSlugId, courseLessonSlugId] = props.params.slug;

  const { course, lesson } = await getCourseAndLesson(
    courseSlugId,
    courseLessonSlugId
  );

  if (!course || !lesson) {
    return notFound();
  }

  if (lesson.id !== courseLessonSlugId) {
    return redirect(
      `/learn/courses/${courseSlugId}/${lesson.id}`,
      RedirectType.replace
    );
  }

  return (
    <HydrationBoundary state={dehydrate(getServerQueryClient())}>
      <DrawerLayout
        PageTitleProps={{ title: lesson.title }}
        PageBreadcrumbsProps={{
          breadcrumbs: [
            {
              label: <Trans id="learn.title">Learn</Trans>,
              href: '/learn'
            },
            {
              label: <Trans id="learn.coursesTitle">Courses</Trans>,
              href: '/learn/courses'
            },
            {
              label: course.title,
              href: `/learn/courses/${course.id}`
            }
          ]
        }}
        drawerContent={<EntitySidebar entity={lesson} parentEntity={course} />}
      >
        <EntityView entity={lesson} parentEntity={course} />
      </DrawerLayout>
    </HydrationBoundary>
  );
}
