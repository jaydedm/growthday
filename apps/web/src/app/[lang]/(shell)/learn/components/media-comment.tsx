// /* eslint-disable react-hooks/exhaustive-deps */
// 'use client';

// import { CommentVisibility } from '@/__generated__/API';
// import { UpdateCommentMutationVariables } from '../graphql/mutations/update-comment.generated';
// import { authStore } from '@/stores/auth-store';
// import { Plural, Trans } from '@lingui/macro';
// import ThumbUpOutlineIcon from '@mui/icons-material/ThumbUpOffAlt';
// import ThumbUpIcon from '@mui/icons-material/ThumbUp';
// import { useTheme } from '@mui/material';
// import Box from '@mui/material/Box';
// import IconButton from '@mui/material/IconButton';
// import Link from '@mui/material/Link';
// import Typography from '@mui/material/Typography';
// import { useCallback, useEffect, useMemo, useState } from 'react';
// import sanitizeHtml from 'sanitize-html';
// import { useCreateCommentMutation } from '../api/comments/create';
// import { useDeleteCommentMutation } from '../api/comments/delete';
// import { useUpdateCommentMutation } from '../api/comments/update';
// import { ListCommentItem } from '../types';
// import { CommentsEditor } from './media-comment-editor';
// import { useCreateCommentLikeMutation } from '../api/commentLikes/create';
// import { useDeleteCommentLikeMutation } from '../api/commentLikes/delete';
// import { MediaCommentCreatedAtTime } from './comment-created-at-time';

// export function MediaComment({
//   entityId,
//   comment,
// }: {
//   entityId: string;
//   comment: ListCommentItem;
// }) {
//   const userProfileId = authStore.get.user()?.userId!;
//   const muiTheme = useTheme();
//   const [editMode, setEditMode] = useState(false);
//   const [replyMode, setReplyMode] = useState(false);
//   const [currentValue, setCurrentValue] = useState(comment.content ?? '');
//   const { isPending: commentIsUpdating, mutateAsync: updateCommentMutation } =
//     useUpdateCommentMutation(entityId, userProfileId);
//   const { mutateAsync: deleteCommentMutation } = useDeleteCommentMutation(
//     entityId,
//     userProfileId
//   );
//   const {
//     isPending: commentReplyIsCreating,
//     mutateAsync: createCommentMutation,
//   } = useCreateCommentMutation(entityId, userProfileId);

//   const {
//     isPending: creatingCommentLike,
//     mutateAsync: createCommentLikeMutation,
//   } = useCreateCommentLikeMutation(entityId, userProfileId);
//   const {
//     isPending: deletingCommentLike,
//     mutateAsync: deleteCommentLikeMutation,
//   } = useDeleteCommentLikeMutation(entityId, userProfileId);

//   useEffect(() => {
//     if (comment.content !== currentValue) {
//       setCurrentValue(comment.content || '');
//     }
//   }, [comment.content]);

//   const createCommentLike = useCallback(
//     () =>
//       createCommentLikeMutation({
//         commentId: comment.id,
//         _version: comment._version,
//         userProfileOwner: userProfileId,
//         currentCommentLikes: comment.likesCount,
//       }),
//     [
//       comment._version,
//       comment.id,
//       comment.likesCount,
//       userProfileId,
//       createCommentLikeMutation,
//     ]
//   );

//   const commentLike = useMemo(
//     () =>
//       comment.likes?.items.find(
//         (like) => like?.userProfileOwner === userProfileId
//       ),
//     [comment._version, comment.likes?.items, userProfileId]
//   );

//   const deleteCommentLike = useCallback(
//     () =>
//       deleteCommentLikeMutation({
//         commentId: comment.id,
//         commentLikeId: commentLike?.id!,
//         currentCommentLikes: comment.likesCount,
//         commentVersion: comment._version,
//       }),
//     [
//       comment._version,
//       comment.id,
//       comment.likesCount,
//       commentLike,
//       deleteCommentLikeMutation,
//     ]
//   );

//   const updateComment = useCallback(
//     async (commentContent: string) => {
//       const sanitizedComment = sanitizeHtml(commentContent);

//       const payload: UpdateCommentMutationVariables = {
//         input: {
//           id: comment.id,
//           content: sanitizedComment,
//           _version: comment._version,
//         },
//       };

//       if (comment.commentRepliesId) {
//         payload.input.commentRepliesId = comment.commentRepliesId;
//       }

//       await updateCommentMutation(payload);
//       setEditMode(false);
//     },
//     [comment._version, updateCommentMutation]
//   );

//   const createCommentReply = async (commentReply: string) => {
//     const sanitizedHtmlComment = sanitizeHtml(commentReply);
//     await createCommentMutation({
//       input: {
//         entityId,
//         content: sanitizedHtmlComment,
//         commentRepliesId: comment.id,
//         commentVisibility: CommentVisibility.VISIBLE as any,
//       },
//     });
//     setReplyMode(false);
//   };

//   const enableEditMode = () => {
//     if (replyMode) {
//       setReplyMode(false);
//     }

//     setEditMode(true);
//   };

//   return (
//     <>
//       <Box
//         key={comment.id}
//         sx={{
//           padding: '8px',
//           borderRadius: '10px',
//           display: 'flex',
//         }}
//       >
//         <Box>
//           <Box
//             sx={{
//               background: muiTheme.palette.secondary.light,
//               margin: '0 8px 0 4px',
//               padding: '8px',
//               borderRadius: '100%',
//               width: '35px',
//               height: '35px',
//               display: 'flex',
//               justifyContent: 'center',
//               alignItems: 'center',
//               fontSize: '1rem',
//               fontWeight: '600',
//               color: muiTheme.palette.text.primary,
//             }}
//           >
//             {comment.author?.displayName[0].toUpperCase()}
//           </Box>
//         </Box>
//         <Box>
//           <Typography variant="h4" sx={{ fontSize: '1rem', fontWeight: '600' }}>
//             {comment.author?.displayName}
//           </Typography>

//           <MediaCommentCreatedAtTime commentCreatedAt={comment.createdAt} />

//           {!editMode && (
//             <>
//               <Box
//                 dangerouslySetInnerHTML={{
//                   __html: currentValue as TrustedHTML,
//                 }}
//                 sx={{
//                   fontSize: '0.9rem',
//                   margin: '0.5rem 0',
//                   '& p': {
//                     margin: 0,
//                   },
//                 }}
//               />

//               <Box sx={{ display: 'flex', alignItems: 'center' }}>
//                 {!commentLike && (
//                   <IconButton
//                     aria-label="Thumbs up comment"
//                     sx={{ padding: '0 8px' }}
//                     onClick={createCommentLike}
//                     disabled={
//                       !userProfileId ||
//                       creatingCommentLike ||
//                       deletingCommentLike
//                     }
//                   >
//                     <ThumbUpOutlineIcon
//                       sx={{
//                         width: '1rem',
//                         height: '1rem',
//                       }}
//                     />
//                   </IconButton>
//                 )}

//                 {commentLike && (
//                   <IconButton
//                     aria-label="Thumbs up comment"
//                     sx={{ padding: '0 8px' }}
//                     onClick={deleteCommentLike}
//                     disabled={
//                       !userProfileId ||
//                       creatingCommentLike ||
//                       deletingCommentLike
//                     }
//                   >
//                     <ThumbUpIcon
//                       sx={{
//                         width: '1rem',
//                         height: '1rem',
//                       }}
//                     />
//                   </IconButton>
//                 )}
//                 <Typography
//                   variant="body1"
//                   sx={{
//                     fontSize: '0.75rem',
//                     paddingTop: '1px',
//                     marginRight: '8px',
//                   }}
//                 >
//                   {comment.likesCount ?? 0}
//                 </Typography>

//                 {userProfileId && !comment.commentRepliesId && (
//                   <Link
//                     color="text.secondary"
//                     sx={{
//                       fontSize: '0.75rem',
//                       marginRight: '8px',
//                     }}
//                     href="#"
//                     onClick={() => setReplyMode((prevState) => !prevState)}
//                   >
//                     <Trans id="media-comment.reply">Reply</Trans>
//                   </Link>
//                 )}

//                 {userProfileId && comment.author?.owner === userProfileId && (
//                   <>
//                     <Link
//                       color="text.secondary"
//                       sx={{
//                         fontSize: '0.75rem',
//                         marginRight: '8px',
//                       }}
//                       onClick={enableEditMode}
//                       href="#"
//                     >
//                       <Trans id="media-comment.edit">Edit</Trans>
//                     </Link>
//                     <Link
//                       color="text.secondary"
//                       sx={{ fontSize: '0.75rem', cursor: 'pointer' }}
//                       href="#"
//                       onClick={() =>
//                         deleteCommentMutation({
//                           input: {
//                             id: comment.id,
//                             _version: comment._version,
//                           },
//                         })
//                       }
//                     >
//                       <Trans id="media-comment.delete">Delete</Trans>
//                     </Link>
//                   </>
//                 )}
//               </Box>
//             </>
//           )}
//         </Box>
//       </Box>

//       {replyMode && (
//         <Box sx={{ paddingLeft: '40px' }}>
//           <CommentsEditor
//             entityId={entityId}
//             mode="REPLY"
//             onCancelHandler={() => setReplyMode(false)}
//             onSubmitHandler={(commentReply: string) => {
//               createCommentReply(commentReply);
//             }}
//             onSubmitLoading={commentReplyIsCreating}
//           />
//         </Box>
//       )}

//       {editMode && (
//         <Box sx={{ paddingLeft: '40px' }}>
//           <CommentsEditor
//             entityId={entityId}
//             mode="EDIT"
//             commentContent={currentValue}
//             onCancelHandler={() => setEditMode(false)}
//             onSubmitHandler={(commentContent: string) => {
//               updateComment(commentContent);
//             }}
//             onSubmitLoading={commentIsUpdating}
//           />
//         </Box>
//       )}

//       {!comment.commentRepliesId && (
//         <Box sx={{ paddingLeft: '30px' }}>
//           {comment.replies?.items?.map((commentReply) => (
//             <MediaComment
//               key={commentReply?.id}
//               comment={commentReply!}
//               entityId={entityId}
//             />
//           ))}
//         </Box>
//       )}
//     </>
//   );
// }
