'use client';

import { CommentsEditor } from './media-comment-editor';
import { CommentSelectionSetResponse } from '@/app/[lang]/(shell)/learn/api/comments/read';
import { useCreateCommentMutation } from '@/app/[lang]/(shell)/learn/api/comments/create';
import { CommentParentType, CommentType } from '@/__generated__/API';

export type MediaCommentAddReplyProps = {
  comment: CommentSelectionSetResponse;
  onCancel(): void;
};

/**
 * Component to add a reply to a comment.
 * It uses the CommentsEditor component for the UI and handles the submission of the reply.
 *
 * @param props - The properties for the component.
 */
export function MediaCommentAddReply({
  comment,
  onCancel,
}: MediaCommentAddReplyProps) {
  const { mutate: createComment, isPending } = useCreateCommentMutation({
    onSuccess: onCancel,
  });

  return (
    <CommentsEditor
      parentId={comment.id}
      commentParentType={CommentParentType.COMMENT}
      mode="REPLY"
      onCancelHandler={() => {
        analytics.track('Click', {
          element_id: 'reply-cancel',
          parent_id: comment.id,
          type: 'BUTTON',
        });
        onCancel();
      }}
      onSubmitHandler={(commentReply: string) => {
        analytics.track('Click', {
          element_id: 'reply-submit',
          parent_id: comment.id,
          type: 'BUTTON',
        });
        createComment({
          content: commentReply,
          parentId: comment.id,
          type: CommentType.REPLY,
          parentType: CommentParentType.COMMENT,
        });
      }}
      onSubmitLoading={isPending}
    />
  );
}
