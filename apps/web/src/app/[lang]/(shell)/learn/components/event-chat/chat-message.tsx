'use client';
import { useS3Images } from '@/hooks/use-s3-images';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import dayjs from 'dayjs';
import { EventChatMessage } from './types';

interface ChatMessageProps {
  message: EventChatMessage;
}

export function ChatMessage({ message }: ChatMessageProps) {
  const [{ data: profileImageUrl }] = useS3Images(
    message?.author?.profileImage?.s3Key
  );

  return (
    <Box id="chat-message-container">
      <Stack spacing={'10px'}>
        <Box>
          <Avatar
            sx={{ width: 28, height: 28 }}
            src={profileImageUrl?.url?.href}
          />
        </Box>
        <Box
          display="flex"
          flexDirection="column"
          sx={{
            width: '100%'
          }}
          id="message-text-container"
        >
          <Box
            display="flex"
            flexDirection="row"
            flexGrow={1}
            justifyContent="space-between"
          >
            <Typography
              sx={{
                fontSize: '14px',
                lineHeight: '20px',
                fontWeight: '600'
              }}
            >
              {message?.author?.displayName ?? "Unknown User"}
            </Typography>
            <Typography
              sx={{
                fontSize: '14px',
                lineHeight: '20px',
                color: 'text.secondary'
              }}
            >
              {dayjs.utc(message.createdAt).tz().format('LT')}
            </Typography>
          </Box>
          <Box>
            <Typography
              sx={{
                fontSize: '14px',
                lineHeight: '20px'
              }}
            >
              {message?.content}
            </Typography>
          </Box>
        </Box>
      </Stack>
    </Box>
  );
}
