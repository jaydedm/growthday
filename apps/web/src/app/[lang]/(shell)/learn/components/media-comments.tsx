'use client';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import 'react-quill/dist/quill.snow.css';
// import { useOnCreateMediaCommentSubscription } from '../api/comments/create';
// import { useListMediaCommentQuery } from '../api/comments/read';
// import { useOnUpdateMediaCommentSubscription } from '../api/comments/update';
// import { useOnDeleteMediaCommentSubscription } from '../api/comments/delete';
import { CommentsEditor } from './media-comment-editor';
import { MediaComment } from './media-comment';

export default function MediaComments({ mediaId }: { mediaId: string }) {
  // const mediaComments = useListMediaCommentQuery(mediaId);

  // useOnCreateMediaCommentSubscription(mediaId);
  // useOnUpdateMediaCommentSubscription(mediaId);
  // useOnDeleteMediaCommentSubscription(mediaId);

  return (
    <Box sx={{ p: 2 }}>
      <CommentsEditor mediaId={mediaId} mode="CREATE" />

      <Stack direction="column" sx={{ marginTop: '8px' }}>
        {/* {mediaComments.data
          ?.reverse()
          .map((comment) => (
            <MediaComment
              key={comment.id}
              mediaId={mediaId}
              comment={comment}
            />
          ))} */}
      </Stack>
    </Box>
  );
}
