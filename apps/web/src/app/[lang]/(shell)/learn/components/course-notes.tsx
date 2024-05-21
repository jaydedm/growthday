// 'use client';

// import compact from 'lodash-es/compact';
// import { useQuery } from '@tanstack/react-query';
// import Accordion from '@mui/material/Accordion';
// import AccordionSummary from '@mui/material/AccordionSummary';
// import AccordionDetails from '@mui/material/AccordionDetails';
// import Box from '@mui/material/Box';
// import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
// import { NoteEditor } from './note-editor';
// import { GetEntityParentItem } from '../types';
// import {
//   EntityType,
//   Note,
//   // SearchableNoteSortableFields,
//   // SearchableSortDirection,
// } from '@/__generated__/API';
// import { createQueryKey } from '@/utils/create-query-key';
// import { useGraphqlClient } from '@/utils/amplify-utils-client';
// import {
//   ListAllNotes,
//   ListAllNotesQueryVariables,
// } from '../../notes/graphql/list-all-notes.generated';

// export type CourseNotesProps = {
//   entityId: string;
//   entityType: EntityType;
//   parentReferenceId?: string;
//   course?: GetEntityParentItem;
// };

// export default function CourseNotes({
//   entityId,
//   entityType,
//   parentReferenceId,
//   course,
// }: CourseNotesProps) {
//   const variables: ListAllNotesQueryVariables = {
//     limit: 20,
//     filter: {
//       _deleted: {
//         ne: true,
//       },
//       parentReferenceId: { eq: parentReferenceId },
//     },
//     // sort: [
//     //   {
//     //     field: SearchableNoteSortableFields.EntityPosition,
//     //     direction: SearchableSortDirection.Asc,
//     //   },
//     //   {
//     //     field: SearchableNoteSortableFields.Pinned,
//     //     direction: SearchableSortDirection.Desc,
//     //   },
//     // ],
//   };

//   const query = ListAllNotes;
//   const queryKey = createQueryKey(query, variables);
//   const graphqlClient = useGraphqlClient();

//   const { data: notes } = useQuery({
//     queryKey,
//     queryFn: async () => {
//       const response = await graphqlClient.graphql({
//         query,
//         variables,
//       });
//       if (response.errors?.length) {
//         throw response.errors;
//       }
//       return response.data;
//     },
//     select: (data) => compact(data.notes?.items),
//   });

//   const courseLevelLessons = course?.children?.items
//     .filter((entity) => entity!.entityType! === EntityType.COURSE_LESSON as any)
//     .sort((a, b) => a!.order - b!.order)
//     .map((entity) => {
//       const entityNotes = notes?.filter((note) => note.entityId === entity!.id);
//       return { ...entity, notes: entityNotes };
//     });

//   const chapters = course?.children?.items
//     .filter((entity) => entity!.entityType! === EntityType.COURSE_CHAPTER as any)
//     .sort((a, b) => a!.order - b!.order)
//     .map((chapter) => {
//       const lessons = chapter?.children?.items
//         .filter((entity) => entity!.entityType! === EntityType.COURSE_LESSON as any)
//         .sort((a, b) => a!.order - b!.order)
//         .map((entity) => {
//           const entityNotes = notes?.filter(
//             (note) => note.entityId === entity!.id
//           );
//           return { ...entity, notes: entityNotes };
//         });
//       chapter!.children!.items = lessons as any[];
//       return chapter;
//     });

//   const courseLevelLessonElements = (courseLevelLessons ?? [])
//     .filter((lesson) => {
//       const lessonNotes = (lesson as any).notes ?? [];
//       return lessonNotes.length > 0;
//     })
//     .map((lesson) => {
//       const noteElements = (lesson as any).notes.map((note: Note) => {
//         return (
//           <NoteEditor
//             note={note}
//             key={note.id}
//             entityId={entityId}
//             entityType={lesson.entityType!}
//             parentReferenceId={parentReferenceId}
//             mode="view"
//           />
//         );
//       });
//       return (
//         <Accordion key={lesson.id}>
//           <AccordionSummary expandIcon={<ExpandMoreIcon />}>
//             {lesson!.title}
//           </AccordionSummary>
//           <AccordionDetails>{noteElements}</AccordionDetails>
//         </Accordion>
//       );
//     });

//   const chapterElements = (chapters ?? [])
//     .filter((chapter) => {
//       const chapterHasNotes = chapter?.children?.items.some((lesson) => {
//         const lessonNotes = (lesson as any).notes ?? [];
//         return lessonNotes.length > 0;
//       });
//       return chapterHasNotes;
//     })
//     .map((chapter) => {
//       const lessonElements = chapter?.children?.items
//         .filter((lesson) => {
//           const lessonHasNotes = (lesson as any).notes.length > 0;
//           return lessonHasNotes;
//         })
//         .map((lesson) => {
//           const noteElements = (lesson as any).notes.map((note: Note) => {
//             return (
//               <NoteEditor
//                 note={note}
//                 key={note.id}
//                 entityId={entityId}
//                 entityType={lesson!.entityType!}
//                 parentReferenceId={parentReferenceId}
//                 mode="view"
//               />
//             );
//           });
//           return (
//             <Accordion key={lesson!.id}>
//               <AccordionSummary expandIcon={<ExpandMoreIcon />}>
//                 {lesson!.title}
//               </AccordionSummary>
//               <AccordionDetails>{noteElements}</AccordionDetails>
//             </Accordion>
//           );
//         });
//       return (
//         <Box key={chapter!.id} sx={{ mt: 2 }}>
//           <Box sx={{ p: 2 }}>{chapter?.title}</Box>
//           {lessonElements}
//         </Box>
//       );
//     });

//   return (
//     <Box sx={{ p: 3 }}>
//       <NoteEditor
//         entityId={entityId}
//         entityType={entityType}
//         parentReferenceId={parentReferenceId}
//       />
//       {courseLevelLessonElements}
//       {chapterElements}
//     </Box>
//   );
// }
