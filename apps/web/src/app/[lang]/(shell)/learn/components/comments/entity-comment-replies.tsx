import { CommentType } from '@/__generated__/API';
import { Plural } from '@lingui/macro';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import compact from 'lodash-es/compact';
import { useOnCreateCommentSubscription } from '../../api/comments/create';
import { useOnDeleteCommentSubscription } from '../../api/comments/delete';
import { useListComments } from '../../api/comments/read';
import { useOnUpdateCommentSubscription } from '../../api/comments/update';
import { EntityComment, EntityCommentProps } from './entity-comment';

export type EntityCommentRepliesProps = Pick<EntityCommentProps, 'comment'> & {
  replyCount: number;
};

/**
 * Component to display replies to a comment.
 * It fetches replies using useListCommentsByParentId and displays them recursively using EntityComment.
 *
 * @param props - The properties for the component.
 */
export function EntityCommentReplies({
  comment,
  replyCount
}: EntityCommentRepliesProps) {
  // Keep replies query disabled by default
  const {
    data: replies,
    fetchNextPage,
    isLoading,
    isFetchingNextPage
  } = useListComments({ parentId: comment.id, type: CommentType.REPLY });

  // Listen to create, delete and update for comment replies
  useOnUpdateCommentSubscription(comment.id);
  useOnCreateCommentSubscription(comment.id);
  useOnDeleteCommentSubscription(comment.id);

  if (isLoading) {
    return null;
  }

  const repliesNotLoaded = replyCount - (replies?.length ?? 0);

  return (
    <>
      <Box sx={{ paddingLeft: '30px' }}>
        {/* Waterfall of comment replies */}
        {compact(replies).map((commentReply) => (
          <EntityComment key={commentReply.id} comment={commentReply} />
        ))}
        {repliesNotLoaded > 0 && (
          <Button
            disabled={isLoading || isFetchingNextPage}
            onClick={() => {
              analytics.track('Click', {
                element_id: 'show-more-replies',
                parent_id: comment.id,
                type: 'BUTTON'
              });
              void fetchNextPage();
            }}
            size="small"
            variant="text"
            color={'secondary'}
          >
            <Plural
              id="entity-comment.loadMore"
              value={repliesNotLoaded}
              one="View 1 reply"
              other="View # replies"
            />
          </Button>
        )}
      </Box>
    </>
  );
}
