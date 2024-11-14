'use client';
import { authStore } from '@/stores/auth-store';
import { chatStore } from '@/stores/chat-store';
import { useTheme } from '@mui/material';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import dayjs from 'dayjs';
import { useState } from 'react';
import { VirtuosoProps } from '../types';
import ChatMessageEditMenu from './chat-message-edit-menu';
import { isUserAdminOrContentModerator } from '../event-chat-helpers';
import { Trans } from '@lingui/react';

export const ChatMessage: VirtuosoProps['ItemContent'] = ({
  data: message,
  context: { messageListRef }
}) => {
  const profileImageUrl = message?.author?.profileImage?.url;
  const user = authStore.get.user();
  const theme = useTheme();

  const isUsersMessage = user?.id === message.owner;
  const isChatMod = isUserAdminOrContentModerator(user);
  const isEditing = chatStore.useTracked.isEditing();
  const userIsBanned = chatStore.useTracked.userIsBanned();

  const [hover, setHover] = useState(false);

  return (
    <Box
      id="chat-message-container"
      sx={{
        p: 1,
        paddingLeft: '16px',
        backgroundColor:
          isEditing === message.id
            ? theme.palette.mode === 'light'
              ? theme.palette.grey[200]
              : theme.palette.grey[800]
            : 'inherit',
        ':hover': {
          backgroundColor:
            isUsersMessage || isChatMod
              ? theme.palette.mode === 'light'
                ? theme.palette.grey[200]
                : theme.palette.grey[800]
              : 'inherit'
        }
      }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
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
            alignItems="center"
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
            <Box display="flex" alignItems="center" gap={1}>
              {(isUsersMessage || isChatMod) && !userIsBanned && (
                <ChatMessageEditMenu
                  message={message}
                  messageListRef={messageListRef}
                  hover={hover}
                  setHover={setHover}
                />
              )}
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
          </Box>
          <Box sx={{ pt: 0.5, position: 'relative' }}>
            <Typography
              sx={{
                fontSize: '14px',
                lineHeight: '20px'
              }}
            >
              {message?.content}{' '}
              {message.isEdited && (
                <>
                  <span style={{ opacity: '.5' }}>
                  {<Trans id="chat.edited-message-label" message='(Edited)'></Trans>}
                  </span>
                </>
              )}
            </Typography>
          </Box>
        </Box>
      </Stack>
    </Box>
  );
};
