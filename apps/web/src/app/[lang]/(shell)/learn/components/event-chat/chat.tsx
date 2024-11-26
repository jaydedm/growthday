'use client';
import { chatStore } from '@/stores/chat-store';
import Box from '@mui/material/Box';
import { useEffect } from 'react';
import ChatFeed from './chat-feed-components/chat-feed';
import { PinnedChatMessages } from './pinned-chat/pinned-chat-feed';

export function LiveChat() {
  const hasPendingNewMessage = chatStore.use.hasPendingNewMessage();
  useEffect(() => {
    if (hasPendingNewMessage) {
      chatStore.set.hasPendingNewMessage(true);
    }
  }, [hasPendingNewMessage]);

  return (
    <Box
      display="flex"
      flexDirection="column"
      flexGrow={1}
      sx={{
        height: 'calc(100% - 49px)',
        width: '100%',
        position: 'absolute',
        backgroundColor: 'var(--mui-palette-background-paper)',
        backgroundImage: 'var(--mui-overlays-1)'
      }}
    >
      <PinnedChatMessages />
      <ChatFeed/>
    </Box>
  );
}
