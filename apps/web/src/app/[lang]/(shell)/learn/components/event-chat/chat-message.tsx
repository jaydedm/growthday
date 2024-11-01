'use client';
import { authStore } from '@/stores/auth-store';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import dayjs from 'dayjs';
import { EventChatMessage, VirtuosoProps } from './types';

interface ChatMessageProps {
  message: EventChatMessage;
}

export const ChatMessage: VirtuosoProps['ItemContent'] = ({ data: message, context }) => {
  const profileImageUrl = message?.author?.profileImage?.url;
  const user = authStore.useTracked.user();

  return (
    <Box
      id="chat-message-container"
      sx={{
        pt: 1,
        pb: 1,
        pl: 1
      }}
    >
      <Stack spacing={'10px'}>
        <Box>
          <Avatar sx={{ width: 28, height: 28 }} src={profileImageUrl} />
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
              {message?.author?.displayName ?? 'Unknown User'}
            </Typography>
            <Typography
              sx={{
                fontSize: '14px',
                lineHeight: '20px',
                color: 'text.secondary'
              }}
            >
              {dayjs.utc(message?.createdAt).tz().format('LT')}
            </Typography>
          </Box>
          <Box
          sx={{pt: .5}}
          >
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
