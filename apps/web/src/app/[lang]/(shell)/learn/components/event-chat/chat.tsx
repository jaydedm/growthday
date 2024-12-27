'use client';
import Box from '@mui/material/Box';
import ChatFeed from './chat-feed-components/chat-feed';
import { PinnedChatMessages } from './pinned-chat/pinned-chat-feed';

export function LiveChat() {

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
