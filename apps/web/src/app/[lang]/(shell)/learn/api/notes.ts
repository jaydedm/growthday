// 'use client';

// import { authStore } from '@/stores/auth-store';
// import { compact } from '@/utils/compact';
// import { createQueryKey } from '@/utils/create-query-key';
// import { useQueryClient } from '@tanstack/react-query';
// import dottie from 'dottie';
// import { produce } from 'immer';
// import { v4 } from 'uuid';
// import { CreateNote } from '../graphql/mutations/create-note.generated';
// import { UpdateNote } from '../graphql/mutations/update-note.generated';
// import { DeleteNote } from '../graphql/mutations/delete-note.generated';
// import {
//   ListNotes,
//   ListNotesQuery,
// } from '../graphql/queries/list-notes.generated';
// import {
//   useGraphqlQuery,
//   useGraphqlMutation,
// } from '@/utils/react-query-client';

// export function useListNoteQuery(entityId: string) {
//   return useGraphqlQuery(
//     ListNotes,
//     { entityId },
//     {
//       select: (data) =>
//         compact(data.listNotes?.items).sort((a: any, b: any) => {
//           if (a.mediaTime! < b.mediaTime!) return -1;
//           if (a.mediaTime! > b.mediaTime!) return 1;
//           return 0;
//         }),
//     }
//   );
// }

// export function useCreateNoteMutation(mediaId: string) {
//   const queryClient = useQueryClient();
//   const queryKey = createQueryKey(ListNotes, { mediaId });

//   return useGraphqlMutation(
//     CreateNote,
//     { noteMediaId: mediaId },
//     {
//       onMutate: async (variables) => {
//         await queryClient.cancelQueries({ queryKey });
//         const previousNotes =
//           queryClient.getQueryData<ListNotesQuery>(queryKey);

//         queryClient.setQueryData<ListNotesQuery>(queryKey, (old) =>
//           // immer returns new object while letting us mutate a draft
//           produce(old ?? {}, (draft) => {
//             // set object structure if not exists
//             dottie.set(draft, 'listNotes.items', draft?.listNotes?.items ?? []);
//             draft.listNotes?.items.push({
//               id: v4(),
//               content: variables.content ?? '',
//               noteMediaId: variables.noteMediaId || mediaId,
//               createdAt: new Date().toISOString(),
//               mediaTime: variables.mediaTime,
//               owner: authStore.get.user()?.userId,
//             });
//           })
//         );

//         return { previousNotes };
//       },
//       onError: (error, newNote, context) => {
//         console.error('Error saving record: ', error, newNote);
//         queryClient.setQueryData(queryKey, context?.previousNotes);
//       },
//       onSettled: (data, _, __, context) => {
//         const newNote = data?.createNote;
//         if (newNote) {
//           queryClient.setQueryData(
//             queryKey,
//             // immer returns new object while letting us mutate a draft
//             produce(context?.previousNotes ?? {}, (draft) => {
//               dottie.set(
//                 draft,
//                 'listNotes.items',
//                 draft?.listNotes?.items ?? []
//               );
//               draft.listNotes?.items.push(newNote);
//             })
//           );
//         }
//       },
//     }
//   );
// }

// export function useUpdateNoteMutation(mediaId: string) {
//   const queryClient = useQueryClient();
//   const queryKey = createQueryKey(ListNotes, { mediaId });

//   return useGraphqlMutation(
//     UpdateNote,
//     {},
//     {
//       onMutate: async (variables) => {
//         await queryClient.cancelQueries({ queryKey });
//         const previousNotes =
//           queryClient.getQueryData<ListNotesQuery>(queryKey);

//         queryClient.setQueryData<ListNotesQuery>(queryKey, (old) =>
//           // immer returns new object while letting us mutate a draft
//           produce(old ?? {}, (draft) => {
//             // set object structure if not exists
//             dottie.set(draft, 'listNotes.items', draft?.listNotes?.items ?? []);
//             draft.listNotes?.items.forEach((item) => {
//               if (item && item.id === variables.id) {
//                 item.content = variables.content ?? '';
//                 item.mediaTime = variables.mediaTime;
//               }
//             });
//           })
//         );

//         return { previousNotes };
//       },
//       onError: (error, updatedNote, context) => {
//         console.error('Error updating record: ', error, updatedNote);
//         queryClient.setQueryData(queryKey, context?.previousNotes);
//       },
//     }
//   );
// }

// export function useDeleteNoteMutation(mediaId: string) {
//   const queryClient = useQueryClient();
//   const queryKey = createQueryKey(ListNotes, { mediaId });

//   return useGraphqlMutation(
//     DeleteNote,
//     {},
//     {
//       onMutate: async (variables) => {
//         await queryClient.cancelQueries({ queryKey });
//         const previousNotes =
//           queryClient.getQueryData<ListNotesQuery>(queryKey);

//         queryClient.setQueryData<ListNotesQuery>(queryKey, (old) =>
//           // immer returns new object while letting us mutate a draft
//           produce(old ?? {}, (draft) => {
//             // set object structure if not exists
//             dottie.set(draft, 'listNotes.items', draft?.listNotes?.items ?? []);
//             draft.listNotes!.items = draft.listNotes!.items.filter(
//               (item) => item?.id !== variables.id
//             );
//           })
//         );

//         return { previousNotes };
//       },
//       onError: (error, updatedNote, context) => {
//         console.error('Error deleting record: ', error, updatedNote);
//         queryClient.setQueryData(queryKey, context?.previousNotes);
//       },
//     }
//   );
// }
