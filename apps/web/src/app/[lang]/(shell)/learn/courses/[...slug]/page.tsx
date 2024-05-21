export default async function CoursePage() {
  return <></>
}

// import { EntityType } from '@/__generated__/API';
// import { GetEntityItem } from '@/app/[lang]/(shell)/learn/types';
// import { generateEntityMetadata } from '@/utils/generate-entity-metadata';
// import type { Metadata } from 'next';
// import { DrawerLayout } from '@/components/layouts/drawer-layout';
// import { PageProps } from '@/types';
// import {
//   fetchGraphqlQuery,
//   getServerQueryClient,
// } from '@/utils/react-query-server';
// import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
// import { notFound, redirect, RedirectType } from 'next/navigation';
// import { MediaSidebar } from '../../components/media-sidebar';
// import { MediaView } from '../../components/media-view';
// import {
//   GetEntity,
//   GetEntityQueryVariables,
// } from '../../graphql/queries/get-entity.generated';
// import { filterEntityRelationship } from '../../../../../../utils/filter-entity-relationship';

// async function getCourseAndLesson(
//   courseSlugId: string,
//   courseLessonSlugId?: string
// ) {
//   const variables: GetEntityQueryVariables = {
//     slugId: courseSlugId,
//     withChildren: true,
//     filter: { entityType: { eq: EntityType.COURSE } },
//   };
//   const courseData = await fetchGraphqlQuery(GetEntity, variables);
//   const course = courseData.entities?.items[0];
//   let lesson: GetEntityItem | undefined;

//   if (course) {
//     lesson = filterEntityRelationship(course, {
//       entityType: EntityType.COURSE_LESSON,
//       slugId: courseLessonSlugId,
//     })?.[0];

//     if (!courseLessonSlugId || !lesson) {
//       lesson = filterEntityRelationship(course, {
//         entityType: EntityType.COURSE_LESSON,
//       })?.[0];
//     }
//   }

//   return {
//     course,
//     lesson,
//   };
// }

// export async function generateMetadata(
//   props: PageProps<{ slug: string[] }>
// ): Promise<Metadata> {
//   const [courseSlugId, courseLessonSlugId] = props.params.slug;
//   const { course, lesson } = await getCourseAndLesson(
//     courseSlugId,
//     courseLessonSlugId
//   );
//   const entity = lesson || course;
//   if (entity) {
//     return generateEntityMetadata(entity);
//   }
//   return {};
// }

// export default async function CoursePage(props: PageProps<{ slug: string[] }>) {
//   const [courseSlugId, courseLessonSlugId] = props.params.slug;

//   const { course, lesson } = await getCourseAndLesson(
//     courseSlugId,
//     courseLessonSlugId
//   );

//   if (!course || !lesson) {
//     return notFound();
//   }

//   if (lesson.slugId !== courseLessonSlugId) {
//     return redirect(
//       `/learn/courses/${courseSlugId}/${lesson.slugId}`,
//       RedirectType.replace
//     );
//   }

//   return (
//     <HydrationBoundary state={dehydrate(getServerQueryClient())}>
//       <DrawerLayout
//         open
//         drawerContent={<MediaSidebar entity={lesson} parentEntity={course} />}
//       >
//         <MediaView entity={lesson} parentEntity={course} />
//       </DrawerLayout>
//     </HydrationBoundary>
//   );
// }
