import { MediaType } from '@/API';
import { filterMediaRelationship } from '../../utils/filter-media-relationship';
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
  GetMedia,
  GetMediaQueryVariables,
} from '../../graphql/queries/get-media.generated';
import { ListNotes } from '../../graphql/queries/list-notes.generated';
import { ListMediaComments } from '../../graphql/queries/list-media-comments.generated';

export default async function CoursePage(props: PageProps<{ slug: string[] }>) {
  const [courseSlugId, courseLessonSlugId] = props.params.slug;

  const variables: GetMediaQueryVariables = {
    slugId: courseSlugId,
    withRelationships: true,
    mediaType: 'COURSE',
  };

  const courseData = await fetchGraphqlQuery(GetMedia, variables);

  const course = courseData.searchMedia?.items[0];

  if (!course) {
    return notFound();
  }

  const selectedLesson = filterMediaRelationship(course, {
    mediaType: MediaType.CourseLesson,
    slugId: courseLessonSlugId,
  })?.[0];

  if (!courseLessonSlugId || !selectedLesson) {
    const firstLesson = filterMediaRelationship(course, {
      mediaType: MediaType.CourseLesson,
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

  await prefetchGraphqlQuery(ListNotes, { mediaId: selectedLesson.id });
  await prefetchGraphqlQuery(ListMediaComments, { mediaId: course.id });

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
