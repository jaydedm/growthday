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
  const [{ data: profileImage }] = useS3Images(
    comment.author?.profileImage?.s3Key
  );

  return (
    <Box>
      <Avatar
        src={profileImage?.url.href}
        alt={comment.author?.displayName ?? ''}
        sx={{
          mr: 1,
          ml: 0.5
        }}
      />
    </Box>
  );
}
