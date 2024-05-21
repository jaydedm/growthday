// 'use client';

// import { useState, useRef, MouseEvent } from 'react';
// import { useLingui } from '@lingui/react';
// import { Trans } from '@lingui/macro';
// import dottie from 'dottie';
// import { produce } from 'immer';
// import { v4 } from 'uuid';
// import { useMutation, useQueryClient } from '@tanstack/react-query';
// import { useGraphqlClient } from '@/utils/amplify-utils-client';
// import { createQueryKey } from '@/utils/create-query-key';
// import { useTheme } from '@mui/material';
// import { styled } from '@mui/material/styles';
// import Box from '@mui/material/Box';
// import Button from '@mui/material/Button';
// import IconButton from '@mui/material/IconButton';
// import Menu from '@mui/material/Menu';
// import MenuItem from '@mui/material/MenuItem';
// import MenuIcon from '@mui/icons-material/MoreVert';
// import VideoCamIcon from '@mui/icons-material/VideocamOutlined';
// import ReactQuill from 'react-quill';
// import 'react-quill/dist/quill.bubble.css';
// import 'react-quill/dist/quill.snow.css';
// import sanitizeHtml from 'sanitize-html';
// import { Markdown } from '@/components/markdown';
// import { authStore } from '@/stores/auth-store';
// import {
//   Note,
//   EntityType,
//   // SearchableNoteSortableFields,
//   // SearchableSortDirection,
// } from '@/__generated__/API';

// import {
//   CreateNote,
//   CreateNoteMutationVariables,
// } from '../graphql/mutations/create-note.generated';
// import {
//   UpdateNote,
//   UpdateNoteMutationVariables,
// } from '../graphql/mutations/update-note.generated';
// import {
//   DeleteNote,
//   DeleteNoteMutationVariables,
// } from '../graphql/mutations/delete-note.generated';

// import {
//   ListAllNotes,
//   ListAllNotesQueryVariables,
//   ListAllNotesQuery,
// } from '../../notes/graphql/list-all-notes.generated';

// export type NoteEditorProps = {
//   entityId: string;
//   entityType: EntityType;
//   parentReferenceId?: string;
//   theme?: 'bubble' | 'snow';
//   note?: Note;
//   mode?: 'view' | 'edit';
// };

// const DarkModeBox = styled(Box)(({ theme }) => ({
//   '& .ql-editor.ql-blank:before': {
//     color: theme.palette.text.secondary,
//   },
//   borderColor: theme.palette.grey[50],
// }));

// export function NoteEditor({
//   entityId,
//   entityType,
//   parentReferenceId,
//   note,
//   theme = 'snow',
//   mode = 'edit',
// }: NoteEditorProps) {
//   const user = authStore.get.user();
//   const [isEditing, setIsEditing] = useState(mode === 'edit');
//   const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
//   const mui = useTheme();
//   const { i18n } = useLingui();
//   const editorContentDefault = note?.content ?? '<p><br></p>';
//   const [value, setValue] = useState(editorContentDefault);
//   const editorRef = useRef<ReactQuill>();
//   const ReactQuillContainer = mui.palette.mode === 'light' ? Box : DarkModeBox;
//   const queryClient = useQueryClient();
//   const graphqlClient = useGraphqlClient();
//   const query = ListAllNotes;
//   const variables: ListAllNotesQueryVariables = {
//     limit: 20,
//     filter: {
//       _deleted: {
//         ne: true,
//       },
//       parentReferenceId: { eq: parentReferenceId || entityId },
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
//   const queryKey = createQueryKey(query, variables);

//   const { mutateAsync: createNoteMutation } = useMutation({
//     mutationFn: async (variables: CreateNoteMutationVariables) => {
//       const response = await graphqlClient.graphql({
//         query: CreateNote,
//         variables: {
//           input: {
//             entityId,
//             entityType: entityType as any,
//             parentReferenceId: parentReferenceId || entityId,
//             ...variables.input,
//           },
//         },
//       });
//       if (response.errors?.length) {
//         throw response.errors;
//       }
//       return response.data;
//     },
//     onMutate: async (variables) => {
//       await queryClient.cancelQueries({ queryKey });
//       const previousNotes =
//         queryClient.getQueryData<ListAllNotesQuery>(queryKey);

//       queryClient.setQueryData<ListAllNotesQuery>(queryKey, (old) =>
//         produce(old ?? {}, (draft) => {
//           dottie.set(draft, 'notes.items', draft?.notes?.items ?? []);
//           draft.notes?.items.push({
//             entityId,
//             parentReferenceId: parentReferenceId || entityId,
//             ...variables.input!,
//             id: v4(),
//             createdAt: new Date().toISOString(),
//             _version: 1,
//           });
//         })
//       );

//       return { previousNotes };
//     },
//     onError: (error, newNote, context) => {
//       console.error('Error saving record: ', error, newNote);
//       queryClient.setQueryData(queryKey, context?.previousNotes);
//     },
//     onSuccess: (data, _, context) => {
//       const newNote = data?.note;
//       if (newNote) {
//         queryClient.setQueryData(
//           queryKey,
//           produce(context?.previousNotes ?? {}, (draft) => {
//             dottie.set(draft, 'notes.items', draft?.notes?.items ?? []);
//             draft.notes?.items.push(newNote);
//           })
//         );
//       }
//     },
//   });

//   const { mutateAsync: updateNoteMutation } = useMutation({
//     mutationFn: async (variables: UpdateNoteMutationVariables) => {
//       const response = await graphqlClient.graphql({
//         query: UpdateNote,
//         variables: {
//           input: {
//             entityId,
//             parentReferenceId: parentReferenceId || entityId,
//             ...variables.input,
//           },
//         },
//       });
//       if (response.errors?.length) {
//         throw response.errors;
//       }
//       return response.data;
//     },
//     onMutate: async (variables) => {
//       await queryClient.cancelQueries({ queryKey });
//       const previousNotes =
//         queryClient.getQueryData<ListAllNotesQuery>(queryKey);

//       queryClient.setQueryData<ListAllNotesQuery>(queryKey, (old) =>
//         produce(old ?? {}, (draft) => {
//           dottie.set(draft, 'notes.items', draft?.notes?.items ?? []);
//           draft.notes?.items.forEach((item) => {
//             if (item && item.id === variables.input?.id) {
//               item.content = variables.input.content ?? '';
//               item.entityPosition = variables.input.entityPosition ?? 0;
//               item._version++;
//             }
//           });
//         })
//       );

//       return { previousNotes };
//     },
//     onError: (error, updatedNote, context) => {
//       console.error('Error updating record: ', error, updatedNote);
//       queryClient.setQueryData(queryKey, context?.previousNotes);
//     },
//   });

//   const { mutateAsync: deleteNoteMutation } = useMutation({
//     mutationFn: async (variables: DeleteNoteMutationVariables) => {
//       const response = await graphqlClient.graphql({
//         query: DeleteNote,
//         variables,
//       });
//       if (response.errors?.length) {
//         throw response.errors;
//       }
//       return response.data;
//     },
//     onMutate: async (variables) => {
//       await queryClient.cancelQueries({ queryKey });
//       const previousNotes =
//         queryClient.getQueryData<ListAllNotesQuery>(queryKey);

//       queryClient.setQueryData<ListAllNotesQuery>(queryKey, (old) =>
//         produce(old ?? {}, (draft) => {
//           dottie.set(draft, 'notes.items', draft?.notes?.items ?? []);
//           draft.notes!.items = draft.notes!.items.filter(
//             (item) => item?.id !== variables.input?.id
//           );
//         })
//       );

//       return { previousNotes };
//     },
//     onError: (error, deletedNote, context) => {
//       console.error('Error deleting record: ', error, deletedNote);
//       queryClient.setQueryData(queryKey, context?.previousNotes);
//     },
//   });

//   const saveNewNote = async () => {
//     try {
//       analytics.track('Click', {
//         element_id: 'note-editor-save-note-button',
//         type: 'BUTTON',
//       });
//       const content = sanitizeHtml(
//         editorRef.current?.unprivilegedEditor?.getHTML() ?? ''
//       );
//       const video = document.getElementsByTagName('video')[0];
//       const entityPosition = video
//         ? (Math.floor(video.currentTime) as number)
//         : 0;
//       await createNoteMutation({
//         input: {
//           entityId,
//           entityType: entityType as any,
//           parentReferenceId,
//           content,
//           entityPosition,
//           pinned: false,
//         },
//       });
//       editorRef.current!.getEditor().setContents(editorContentDefault as any);
//     } catch (e) {
//       console.log('error saving new note: ', e);
//     }
//   };

//   const updateNote = async () => {
//     if (note) {
//       try {
//         analytics.track('Click', {
//           element_id: 'note-editor-update-note-button',
//           type: 'BUTTON',
//         });
//         const content = sanitizeHtml(
//           editorRef.current?.unprivilegedEditor?.getHTML() ?? ''
//         );
//         const video = document.getElementsByTagName('video')[0];
//         const entityPosition = video
//           ? (Math.floor(video.currentTime) as number)
//           : 0;
//         await updateNoteMutation({
//           input: {
//             id: note.id,
//             content,
//             entityPosition,
//             // _version: note._version,
//           },
//         });
//         setIsEditing(false);
//       } catch (e) {
//         console.log('error updating note: ', e);
//       }
//     }
//   };

//   const deleteNote = async () => {
//     if (note) {
//       try {
//         analytics.track('Click', {
//           element_id: 'note-editor-delete-note-button',
//           type: 'BUTTON',
//         });
//         setAnchorEl(null);
//         await deleteNoteMutation({
//           input: {
//             id: note.id,
//             // _version: note._version,
//           },
//         });
//       } catch (e) {
//         console.log('error: ', e);
//       }
//     }
//   };

//   const toTwoDigits = (val: number) =>
//     val.toLocaleString('en-US', {
//       minimumIntegerDigits: 2,
//       useGrouping: false,
//     });

//   const displayTime = (sec: number | null | undefined) => {
//     const second = sec || 0;
//     const h = toTwoDigits(Math.floor(second / 3600));
//     const m = toTwoDigits(Math.floor((second % 3600) / 60));
//     const s = toTwoDigits(Math.floor((second % 3600) % 60));
//     return `${h}:${m}:${s}`;
//   };

//   return (
//     <>
//       {isEditing && (
//         <ReactQuillContainer
//           sx={{
//             position: 'relative',
//             display: 'block',
//             px: 1,
//             pb: 3,
//             borderRadius: '5px',
//             '& .ql-editor': {
//               minHeight: '120px',
//               fontSize: '16px',
//             },
//           }}
//         >
//           <ReactQuill
//             id="react-quill"
//             ref={editorRef as any}
//             theme={theme}
//             value={value}
//             onChange={setValue}
//             placeholder={i18n.t('note-editor.placeholder')}
//             modules={{
//               toolbar: {
//                 container: [
//                   ['bold', 'italic', 'underline'],
//                   [{ list: 'ordered' }, { list: 'bullet' }],
//                   ['link'],
//                 ],
//               },
//             }}
//           />
//           <Box sx={{ position: 'absolute', bottom: '30px', right: '15px' }}>
//             {editorRef.current &&
//               editorRef.current?.unprivilegedEditor?.getHTML() !==
//                 editorContentDefault && (
//                 <Button
//                   id={
//                     note
//                       ? 'note-editor-update-note-button'
//                       : 'note-editor-save-note-button'
//                   }
//                   variant="contained"
//                   size="small"
//                   onClick={note ? updateNote : saveNewNote}
//                   disabled={!user}
//                 >
//                   {note ? (
//                     <Trans id="note-editor.update">Update</Trans>
//                   ) : (
//                     <Trans id="note-editor.save">Save</Trans>
//                   )}
//                 </Button>
//               )}
//             {note && (
//               <Button
//                 id="note-editor-cancel-button"
//                 variant="text"
//                 size="small"
//                 onClick={() => {
//                   analytics.track('Click', {
//                     element_id: 'note-editor-cancel-button',
//                     type: 'BUTTON',
//                   });
//                   setIsEditing(false);
//                 }}
//               >
//                 <Trans id="note-editor.cancel">Cancel</Trans>
//               </Button>
//             )}
//           </Box>
//         </ReactQuillContainer>
//       )}
//       {!isEditing && note && (
//         <Box>
//           <Box
//             sx={{
//               display: 'flex',
//               flexDirection: 'row',
//               width: '100%',
//               justifyContent: 'space-between',
//             }}
//           >
//             <Button
//               id="note-editor-progress-button"
//               variant="text"
//               onClick={() => {
//                 analytics.track('Click', {
//                   element_id: 'note-editor-progress-button',
//                   type: 'BUTTON',
//                 });
//                 const video = document.getElementsByTagName('video')[0];
//                 if (video) {
//                   const isPaused = video.paused;
//                   if (!isPaused) video.pause();
//                   video.currentTime = note?.entityPosition ?? 0;
//                   if (!isPaused) video.play();
//                 }
//               }}
//             >
//               <VideoCamIcon sx={{ mr: 1 }} />
//               {displayTime(note?.entityPosition)}
//             </Button>
//             <IconButton
//               id="note-editor-menu-button"
//               size="small"
//               onClick={(event: MouseEvent<HTMLElement>) => {
//                 analytics.track('Click', {
//                   element_id: 'note-editor-menu-button',
//                   type: 'BUTTON',
//                 });
//                 setAnchorEl(event.currentTarget);
//               }}
//             >
//               <MenuIcon />
//             </IconButton>
//           </Box>
//           <Markdown color="text.secondary">{note?.content}</Markdown>

//           <Menu
//             anchorEl={anchorEl}
//             open={Boolean(anchorEl)}
//             onClose={() => setAnchorEl(null)}
//             anchorOrigin={{
//               vertical: 'top',
//               horizontal: 'left',
//             }}
//             transformOrigin={{
//               vertical: 'top',
//               horizontal: 'left',
//             }}
//             elevation={2}
//           >
//             <MenuItem
//               id="note-editor-edit-note-button"
//               onClick={() => {
//                 analytics.track('Click', {
//                   element_id: 'note-editor-edit-note-button',
//                   type: 'BUTTON',
//                 });
//                 setIsEditing(true);
//                 setAnchorEl(null);
//               }}
//               disabled={!user}
//             >
//               <Trans id="note-editor.edit">Edit</Trans>
//             </MenuItem>
//             <MenuItem
//               id="note-editor-delete-note-button"
//               onClick={deleteNote}
//               disabled={!user}
//             >
//               <Trans id="note-editor.delete">Delete</Trans>
//             </MenuItem>
//           </Menu>
//         </Box>
//       )}
//     </>
//   );
// }
