'use client';

import { compact } from '@/utils/compact';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import 'react-quill/dist/quill.snow.css';
import { useListCommentsQuery } from '../api/comments/read';
import { useOnCreateCommentSubscription } from '../api/comments/create';
import { useOnUpdateCommentSubscription } from '../api/comments/update';
import { useOnDeleteCommentSubscription } from '../api/comments/delete';
import { CommentsEditor } from './media-comment-editor';
import { MediaComment } from './media-comment';
import { authStore } from '@/stores/auth-store';

export default function MediaComments({ entityId }: { entityId: string }) {
  const userProfileId = authStore.get.user()?.userId!;
  const mediaComments = useListCommentsQuery(entityId, userProfileId);

  useOnCreateCommentSubscription(entityId, userProfileId);
  useOnUpdateCommentSubscription(entityId, userProfileId);
  useOnDeleteCommentSubscription(entityId, userProfileId);

  return (
    <Box sx={{ p: 2 }}>
      <CommentsEditor entityId={entityId} mode="CREATE" />

      <Stack direction="column" sx={{ marginTop: '8px' }}>
        {compact(mediaComments.data)
          .reverse()
          .map((comment) => (
            <MediaComment
              key={comment.id}
              entityId={entityId}
              comment={comment}
            />
          ))}
      </Stack>
    </Box>
  );
}
