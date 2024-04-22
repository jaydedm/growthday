import { EntityType } from '@/API';
import { ListNotesByParentId } from '../../graphql/queries/list-notes-by-parent-id.generated';
import { ListComments } from '../../graphql/queries/list-comments.generated';
import { DrawerLayout } from '@/components/layouts/drawer-layout';
import { PageProps } from '@/types';
import {
  fetchGraphqlQuery,
  getServerQueryClient,
  prefetchGraphqlQuery,
} from '@/utils/react-query-server';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { notFound, redirect, RedirectType } from 'next/navigation';
import { MediaSidebar } from '../../components/media-sidebar';
import { MediaView } from '../../components/media-view';
import {
  GetEntity,
  GetEntityQueryVariables,
} from '../../graphql/queries/get-entity.generated';
import { filterEntityRelationship } from '../../utils/filter-entity-relationship';

export default async function CoursePage(props: PageProps<{ slug: string[] }>) {
  const [courseSlugId, courseLessonSlugId] = props.params.slug;

  const variables: GetEntityQueryVariables = {
    slugId: courseSlugId,
    withRelationships: true,
    filter: { entityType: { eq: EntityType.Course } },
  };

  const courseData = await fetchGraphqlQuery(GetEntity, variables);

  const course = courseData.entities?.items[0];

  if (!course) {
    return notFound();
  }

  const selectedLesson = filterEntityRelationship(course, {
    entityType: EntityType.CourseLesson,
    slugId: courseLessonSlugId,
  })?.[0];

  if (!courseLessonSlugId || !selectedLesson) {
    const firstLesson = filterEntityRelationship(course, {
      entityType: EntityType.CourseLesson,
    })?.[0];

    if (firstLesson) {
      return redirect(
        `/learn/courses/${courseSlugId}/${firstLesson.slugId}`,
        RedirectType.replace
      );
    } else {
      return notFound();
    }
  }

  await prefetchGraphqlQuery(ListNotesByParentId, {
    entityId: selectedLesson.id,
  });
  await prefetchGraphqlQuery(ListComments, { entityId: course.id });

  return (
    <HydrationBoundary state={dehydrate(getServerQueryClient())}>
      <DrawerLayout
        open
        drawerContent={
          <MediaSidebar media={selectedLesson} parentMedia={course} />
        }
      >
        <MediaView media={selectedLesson} parentMedia={course} />
      </DrawerLayout>
    </HydrationBoundary>
  );
}
