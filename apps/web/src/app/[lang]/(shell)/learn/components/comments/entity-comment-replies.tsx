import { CommentType } from '@/__generated__/API';
import { Plural } from '@lingui/macro';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import compact from 'lodash-es/compact';
import {
  CommentSelectionSetResponse,
  useListComments
} from '../../api/comments/read';
import { EntityComment, EntityCommentProps } from './entity-comment';

export type EntityCommentRepliesProps = Pick<
  EntityCommentProps,
  'enableImageUpload'
> & {
  comment: Pick<CommentSelectionSetResponse, 'threadId' | 'id'>;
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
  replyCount,
  enableImageUpload
}: EntityCommentRepliesProps) {
  // Keep replies query disabled by default
  const {
    data: replies,
    fetchNextPage,
    isLoading,
    isFetchingNextPage
  } = useListComments({
    threadId: comment.threadId,
    parentId: comment.id ?? '',
    type: CommentType.REPLY
  });

  if (isLoading) {
    return null;
  }

  const repliesNotLoaded = replyCount - (replies?.length ?? 0);

  return (
    <>
      <Box sx={{ paddingTop: '8px' }}>
        {/* Waterfall of comment replies */}
        {compact(replies).map((commentReply) => (
          <EntityComment
            enableImageUpload={enableImageUpload}
            key={commentReply.id}
            comment={commentReply}
          />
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
