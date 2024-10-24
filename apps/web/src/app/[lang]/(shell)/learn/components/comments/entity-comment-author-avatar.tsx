import { Avatar, Box } from '@mui/material';
import { EntityCommentProps } from './entity-comment';

export type EntityCommentAuthorProps = Pick<EntityCommentProps, 'comment'>;

/**
 * Component to render avatar of comment's author
 * Handles fetching image from storage layer
 *
 * @param comment - The comment object
 */
export function EntityCommentAuthorAvatar({
  comment
}: EntityCommentAuthorProps) {
  const src = comment.author?.profileImage?.url;

  return (
    <Box>
      <Avatar
        src={src}
        alt={comment.author?.displayName ?? ''}
        sx={{
          mr: 1,
          ml: 0.5
        }}
      />
    </Box>
  );
}
