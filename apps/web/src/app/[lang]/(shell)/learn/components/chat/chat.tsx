'use client';
import Box from '@mui/material/Box';
import { ChatFeed } from './chat-feed';
import { ChatInput } from './chat-input';
import { PinnedChatMessages } from './chat-pin';

export function LiveChat() {
  return (
    <Box
      display="flex"
      flexDirection="column"
      flexGrow={1}
      sx={{
        height: '94%',
        width: '100%',
        position: 'absolute'
      }}
    >
      <PinnedChatMessages />
      <ChatFeed />
      <ChatInput />
    </Box>
  );
}
