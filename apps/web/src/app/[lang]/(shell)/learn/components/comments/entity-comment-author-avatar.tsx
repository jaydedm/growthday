import { useS3Images } from '@/hooks/use-s3-images';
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
  const author = comment.author;
  const [{ data: profileImage }] = useS3Images(author?.profileImage?.s3Key);

  return (
    <Box>
      <Avatar
        src={profileImage?.url.href}
        alt={author?.displayName ?? ''}
        sx={{
          mr: 1,
          ml: 0.5
        }}
      />
    </Box>
  );
}
