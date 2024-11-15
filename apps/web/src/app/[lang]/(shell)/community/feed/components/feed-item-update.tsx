'use client';

import { CdnImage, CommentParentType, CommentType } from '@/__generated__/API';
import { useUpdateCommentMutation } from '@/app/[lang]/(shell)/learn/api/comments/update';
import { EntityCommentsEditor } from '@/app/[lang]/(shell)/learn/components/comments/entity-comment-editor';
import { CommunityFeedItem } from './feed-card';

export type EntityCommentUpdateProps = {
  feed: CommunityFeedItem;
  onCancel(): void;
  enableImageUpload?: boolean;
};

/**
 * Component to update an existing comment.
 * It uses the EntityCommentsEditor component for the UI and handles the submission of the updated comment content.
 *
 * @param props - The properties for the component.
 */
export function FeedItemUpdate({
  feed,
  onCancel,
  enableImageUpload
}: EntityCommentUpdateProps) {
  const { mutate: updateComment, isPending } = useUpdateCommentMutation();

  return (
    <EntityCommentsEditor
      threadId={feed.parentId ?? ''}
      initialCommentImages={feed.images as CdnImage[]}
      commentParentType={feed.parentType as CommentParentType}
      parentId={feed?.parentId || ''}
      mode="EDIT"
      commentContent={feed?.content || ''}
      onCancelHandler={() => {
        analytics.track('Click', {
          element_id: 'edit-cancel',
          parent_id: feed.commentId,
          type: 'BUTTON'
        });
        onCancel();
      }}
      onSubmitHandler={(commentContent: string, images) => {
        analytics.track('Click', {
          element_id: 'edit-submit',
          parent_id: feed.parentId,
          type: 'BUTTON'
        });
        updateComment({
          threadId: feed.parentId ?? '',
          content: commentContent,
          id: feed.commentId ?? '',
          parentId: feed.parentId ?? '',
          type: CommentType.COMMENT,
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
