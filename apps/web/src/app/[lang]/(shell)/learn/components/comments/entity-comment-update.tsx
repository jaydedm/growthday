'use client';

import { CdnImage, CommentParentType } from '@/__generated__/API';
import { CommentSelectionSetResponse } from '../../api/comments/read';
import { useUpdateCommentMutation } from '../../api/comments/update';
import { EntityCommentsEditor } from './entity-comment-editor';

export type EntityCommentUpdateProps = {
  comment: CommentSelectionSetResponse;
  onCancel(): void;
  enableImageUpload?: boolean;
};

/**
 * Component to update an existing comment.
 * It uses the EntityCommentsEditor component for the UI and handles the submission of the updated comment content.
 *
 * @param props - The properties for the component.
 */
export function EntityCommentUpdate({
  comment,
  onCancel,
  enableImageUpload
}: EntityCommentUpdateProps) {
  const { mutate: updateComment, isPending } = useUpdateCommentMutation();

  return (
    <EntityCommentsEditor
      threadId={comment.threadId}
      initialCommentImages={comment.images as CdnImage[]}
      commentParentType={comment.parentType as CommentParentType}
      parentId={comment.parentId}
      mode="EDIT"
      commentContent={comment.content}
      onCancelHandler={() => {
        analytics.track('Click', {
          element_id: 'edit-cancel',
          parent_id: comment.id,
          type: 'BUTTON'
        });
        onCancel();
      }}
      onSubmitHandler={(commentContent: string, images) => {
        analytics.track('Click', {
          element_id: 'edit-submit',
          parent_id: comment.id,
          type: 'BUTTON'
        });
        updateComment({
          threadId: comment.threadId,
          content: commentContent,
          id: comment.id ?? '',
          parentId: comment.parentId,
          type: comment.type,
          images
        });
        // Call the onCancel function to close the editor after submitting the update
        onCancel();
      }}
      onSubmitLoading={isPending}
      enableImageUpload={enableImageUpload}
    />
  );
}
