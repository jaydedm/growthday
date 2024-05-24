import { EntityType } from '@/__generated__/API';
import {
  GetEntityFilterInput,
  getEntityQueryKey,
  getEntityVariables,
} from '@/api/entities/query-options';
import {
  EntityItem,
  ParentEntityItem,
  parentEntitySelectionSet,
} from '@/api/entities/types';
import { DrawerLayout } from '@/components/layouts/drawer-layout';
import { PageProps } from '@/types';
import { getServerGraphqlClient } from '@/utils/amplify-utils-server';
import { generateEntityMetadata } from '@/utils/generate-entity-metadata';
import { getServerQueryClient } from '@/utils/react-query-server';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import type { Metadata } from 'next';
import { notFound, redirect, RedirectType } from 'next/navigation';
import { filterEntityRelationship } from '@/utils/filter-entity-relationship';
import { MediaSidebar } from '../../components/media-sidebar';
import { MediaView } from '../../components/media-view';

async function getCourseAndLesson(
  courseSlugId: string,
  courseLessonSlugId?: string
) {
  const variables: GetEntityFilterInput = {
    slugId: courseSlugId,
  };
  const course = await getServerQueryClient().fetchQuery({
    queryKey: getEntityQueryKey(variables),
    async queryFn() {
      const { data: entity, errors } =
        await getServerGraphqlClient().models.Entity.get(
          getEntityVariables(variables),
          { selectionSet: parentEntitySelectionSet }
        );
      if (errors?.length) {
        throw errors;
      }
      return entity as ParentEntityItem;
    },
  });

  let lesson: EntityItem | undefined;

  if (course) {
    lesson = filterEntityRelationship(course, {
      type: EntityType.COURSE_LESSON,
      slugId: courseLessonSlugId,
    })?.[0];

    if (!courseLessonSlugId || !lesson) {
      lesson = filterEntityRelationship(course, {
        type: EntityType.COURSE_LESSON,
      })?.[0];
    }
  }

  return {
    course,
    lesson,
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

  return (
    <HydrationBoundary state={dehydrate(getServerQueryClient())}>
      <DrawerLayout
        open
        drawerContent={<MediaSidebar entity={lesson} parentEntity={course} />}
      >
        <MediaView entity={lesson} parentEntity={course} />
      </DrawerLayout>
    </HydrationBoundary>
  );
}
