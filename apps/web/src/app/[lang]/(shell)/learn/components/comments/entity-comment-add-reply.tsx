'use client';

import { CommentParentType, CommentType } from '@/__generated__/API';
import { useCreateCommentMutation } from '../../api/comments/create';
import { CommentSelectionSetResponse } from '../../api/comments/read';
import { EntityCommentsEditor } from './entity-comment-editor';

export type EntityCommentAddReplyProps = {
  comment: Pick<CommentSelectionSetResponse, 'id' | 'threadId'>;
  onCancel?(): void;
  enableImageUpload?: boolean;
};

/**
 * Component to add a reply to a comment.
 * It uses the EntityCommentsEditor component for the UI and handles the submission of the reply.
 *
 * @param props - The properties for the component.
 */
export function EntityCommentAddReply({
  comment,
  onCancel,
  enableImageUpload
}: EntityCommentAddReplyProps) {
  const { mutate: createComment, isPending } = useCreateCommentMutation({
    onSuccess: onCancel
  });

  return (
    <EntityCommentsEditor
      threadId={comment.threadId}
      parentId={comment.id ?? ''}
      commentParentType={CommentParentType.COMMENT}
      mode="REPLY"
      onCancelHandler={
        onCancel
          ? () => {
              analytics.track('Click', {
                element_id: 'reply-cancel',
                parent_id: comment.id,
                type: 'BUTTON'
              });
              onCancel?.();
            }
          : undefined
      }
      onSubmitHandler={(commentReply, images) => {
        analytics.track('Click', {
          element_id: 'reply-submit',
          parent_id: comment.id,
          type: 'BUTTON'
        });
        createComment({
          threadId: comment.threadId,
          content: commentReply,
          parentId: comment.id ?? '',
          type: CommentType.REPLY,
          parentType: CommentParentType.COMMENT,
          images
        });
      }}
      onSubmitLoading={isPending}
      enableImageUpload={enableImageUpload}
    />
  );
}
