import { EntityType } from '@/__generated__/API';
import { getParentEntity } from '@/api/entities/get-server';

import { EntityItem } from '@/api/entities/types';
import { DrawerLayout } from '@/components/layouts/drawer-layout';
import { PageProps } from '@/types';
import { generateEntityMetadata } from '@/utils/generate-entity-metadata';
import { getServerQueryClient } from '@/utils/react-query-server';
import { Trans } from '@lingui/macro';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import type { Metadata } from 'next';
import { notFound, redirect, RedirectType } from 'next/navigation';
import { filterEntityRelationship } from '@/utils/filter-entity-relationship';
import { EntitySidebar } from '../../components/entities/entity-sidebar';
import { EntityView } from '../../components/entities/entity-view';

async function getCourseAndLesson(
  courseSlugId: string,
  courseLessonSlugId?: string
) {
  const course = await getParentEntity({ slugId: courseSlugId });

  let lesson: EntityItem | undefined;

  if (course) {
    lesson = filterEntityRelationship(course, {
      entityType: EntityType.COURSE_LESSON,
      slugId: courseLessonSlugId
    })?.[0];

    if (!courseLessonSlugId || !lesson) {
      lesson = filterEntityRelationship(course, {
        entityType: EntityType.COURSE_LESSON
      })?.[0];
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

  if (lesson.slugId !== courseLessonSlugId) {
    return redirect(
      `/learn/courses/${courseSlugId}/${lesson.slugId}`,
      RedirectType.replace
    );
  }

  const { title, description } = generateEntityMetadata(lesson);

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
              href: `/learn/courses/${course.slugId}`
            }
          ]
        }}
        SocialShareButtonProps={{ title, description }}
        drawerContent={<EntitySidebar entity={lesson} parentEntity={course} />}
      >
        <EntityView entity={lesson} parentEntity={course} />
      </DrawerLayout>
    </HydrationBoundary>
  );
}
