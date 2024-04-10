import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';
import { getIsSignedInServer } from '@/actions/get-is-signed-in-server';
import { DrawerLayout } from '@/components/layouts/drawer-layout';
import { PageProps } from '@/types';
import { graphqlServerClient } from '@/utils/amplify-utils-server';
import { notFound, redirect, RedirectType } from 'next/navigation';
import { MediaSidebar } from '../../components/media-sidebar';
import { MediaView } from '../../components/media-view';
import { GetCourseQuery } from '../../graphql/get-course-query.generated';
import { ListNotes } from '../../graphql/list-notes.generated';
import { getQueryClient } from '@/utils/get-query-client';

export default async function CoursePage(props: PageProps<{ slug: string[] }>) {
  const [courseSlugId, courseLessonSlugId] = props.params.slug;
  const queryClient = getQueryClient();

  const { data: courseData } = await graphqlServerClient().graphql({
    query: GetCourseQuery,
    variables: {
      slugId: courseSlugId,
      isSignedIn: getIsSignedInServer(),
    },
  });

  const course = courseData.searchMedia?.items[0];

  if (!course) {
    return notFound();
  }

  const lessons = [
    ...(course.lessons?.medias?.items ?? []),
    ...(course.childRelationships?.medias?.items
      ?.map((chapter) => chapter?.childRelationships?.medias?.items)
      .flat(1) ?? []),
  ];

  // merging chapters and lessons to make it easy for outline view
  // withing graphql, lessons is aliased to prevent any unecessary connection
  // to be called in chapters
  course.childRelationships = {
    medias: {
      items: [
        ...(course.lessons?.medias?.items ?? []),
        ...(course.childRelationships?.medias?.items ?? []),
      ],
    },
  };

  const selectedLesson = lessons.find(
    (lesson) =>
      courseLessonSlugId &&
      lesson?.slugId &&
      lesson.slugId === courseLessonSlugId
  );

  if (!courseLessonSlugId || !selectedLesson) {
    // TODO: First lesson needs sorting or from recently played
    const firstLesson = lessons.find(
      (lesson) =>
        lesson?.slugId &&
        (!selectedLesson || selectedLesson.slugId !== lesson.slugId)
    );

    if (firstLesson) {
      return redirect(
        `/learn/courses/${courseSlugId}/${firstLesson.slugId}`,
        RedirectType.replace
      );
    } else {
      return notFound();
    }
  }

  await queryClient.prefetchQuery({
    queryKey: ['notes'],
    queryFn: async () => {
      const response = await graphqlServerClient().graphql({
        query: ListNotes,
        variables: { mediaId: selectedLesson.id }
      });
      const notes = response?.data.listNotes?.items;
      if (!notes) return [];
      return notes;
    },
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <DrawerLayout
        open
        drawerContent={
          <MediaSidebar
            media={selectedLesson}
            parentMedia={course}
          />
        }
      >
        <MediaView parentMedia={course} media={selectedLesson} />
      </DrawerLayout>
    </HydrationBoundary>
  );
}
