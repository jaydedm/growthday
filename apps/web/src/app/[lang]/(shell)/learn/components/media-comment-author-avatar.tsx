import { MediaCommentProps } from '@/app/[lang]/(shell)/learn/components/media-comment';
import { useS3Images } from '@/hooks/use-s3-images';
import { Avatar, Box } from '@mui/material';

export type MediaCommentAuthorProps = Pick<MediaCommentProps, 'comment'>;

/**
 * Component to render avatar of comment's author
 * Handles fetching image from storage layer
 *
 * @param comment - The comment object
 */
export function MediaCommentAuthorAvatar({ comment }: MediaCommentAuthorProps) {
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
