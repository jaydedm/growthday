'use client';

import { EntityCommentsEditor } from './entity-comment-editor';
import { CommentSelectionSetResponse } from '../../api/comments/read';
import { useUpdateCommentMutation } from '../../api/comments/update';

export type EntityCommentUpdateProps = {
  comment: CommentSelectionSetResponse;
  onCancel(): void;
};

/**
 * Component to update an existing comment.
 * It uses the EntityCommentsEditor component for the UI and handles the submission of the updated comment content.
 *
 * @param props - The properties for the component.
 */
export function EntityCommentUpdate({
  comment,
  onCancel
}: EntityCommentUpdateProps) {
  const { mutate: updateComment, isPending } = useUpdateCommentMutation();

  return (
    <EntityCommentsEditor
      commentParentType={comment.parentType}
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
      onSubmitHandler={(commentContent: string) => {
        analytics.track('Click', {
          element_id: 'edit-submit',
          parent_id: comment.id,
          type: 'BUTTON'
        });
        updateComment({
          content: commentContent,
          id: comment.id,
          parentId: comment.parentId,
          type: comment.type
        });
        // Call the onCancel function to close the editor after submitting the update
        onCancel();
      }}
      onSubmitLoading={isPending}
    />
  );
}
