'use client';

import { authStore } from '@/stores/auth-store';
import { Box, Divider, Stack, Typography, useTheme } from '@mui/material';
import { useState } from 'react';
import { EventChatMessage } from '../types';
import PinnedChatMessageEditMenu from './pinned-chat-message-edit-menu';
import { isUserAdminOrContentModerator } from '../event-chat-helpers';
import { RenderHTML } from '@/libs/editor/html';

export function PinnedChatMessage({
  message,
  length,
  idx
}: {
  message: EventChatMessage;
  length: number;
  idx: number;
}) {
  const theme = useTheme();
  const [hover, setHover] = useState(false);
  const user = authStore.get.user();
  const isChatMod = isUserAdminOrContentModerator(user);

  return (
    <>
      <Box
        id="pinned-chat-message-container"
        sx={{
          p: 2,
          backgroundColor: hover
            ? theme.palette.mode === 'light'
              ? theme.palette.grey[100]
              : theme.palette.grey[800]
            : 'inherit',
          ':hover': {
            backgroundColor:
              theme.palette.mode === 'light'
                ? theme.palette.grey[200]
                : theme.palette.grey[700]
          },
          cursor: hover ? 'pointer' : 'default'
        }}
        onMouseEnter={() => isChatMod && setHover(true)}
        onMouseLeave={() => isChatMod && setHover(false)}
      >
        <Stack spacing="10px">
          <Box
            display="flex"
            alignItems="center"
            gap={1}
            justifyContent="space-between"
            width="100%"
          >
            <Typography
              sx={{
                fontSize: '14px',
                lineHeight: '20px'
              }}
            >
              <RenderHTML>{message.content}</RenderHTML>
            </Typography>
            {isChatMod && (
              <PinnedChatMessageEditMenu
                hover={hover}
                setHover={setHover}
                message={message}
              />
            )}
          </Box>
        </Stack>
      </Box>
      {idx < length - 1 && (
        <Divider
          sx={{
            backgroundColor:
              theme.palette.mode === 'light'
                ? theme.palette.secondary.main
                : theme.palette.secondary.dark
          }}
        />
      )}
    </>
  );
}
