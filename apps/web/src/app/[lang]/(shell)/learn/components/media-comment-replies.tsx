import {
  MediaComment,
  MediaCommentProps,
} from '@/app/[lang]/(shell)/learn/components/media-comment';
import { useListComments } from '@/app/[lang]/(shell)/learn/api/comments/read';
import Box from '@mui/material/Box';
import compact from 'lodash-es/compact';
import { Plural } from '@lingui/macro';
import Button from '@mui/material/Button';
import { useOnUpdateCommentSubscription } from '@/app/[lang]/(shell)/learn/api/comments/update';
import { useOnCreateCommentSubscription } from '@/app/[lang]/(shell)/learn/api/comments/create';
import { useOnDeleteCommentSubscription } from '@/app/[lang]/(shell)/learn/api/comments/delete';
import { CommentType } from '@/__generated__/API';

export type MediaCommentRepliesProps = Pick<MediaCommentProps, 'comment'> & {
  replyCount: number;
};

/**
 * Component to display replies to a comment.
 * It fetches replies using useListCommentsByParentId and displays them recursively using MediaComment.
 *
 * @param props - The properties for the component.
 */
export function MediaCommentReplies({
  comment,
  replyCount,
}: MediaCommentRepliesProps) {
  // Keep replies query disabled by default
  const {
    data: replies,
    fetchNextPage,
    isLoading,
    isFetchingNextPage,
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
          <MediaComment key={commentReply.id} comment={commentReply} />
        ))}
        {repliesNotLoaded > 0 && (
          <Button
            disabled={isLoading || isFetchingNextPage}
            onClick={() => {
              analytics.track('Click', {
                element_id: 'show-more-replies',
                parent_id: comment.id,
                type: 'BUTTON',
              });
              fetchNextPage();
            }}
            size="small"
            variant="text"
            color={'secondary'}
          >
            <Plural
              id="media-comment.loadMore"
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
