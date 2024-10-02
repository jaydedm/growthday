'use client';
import { useTheme } from '@mui/material';
import Box from '@mui/material/Box';
import { ChatFeed } from './chat-feed';
import { ChatInput } from './chat-input';
import { PinnedChatMessages } from './chat-pinned';

export function LiveChat() {
  const theme = useTheme();
    const paperBackground = theme.palette.mode === 'light' ? '': '#1E1E1E'
  return (
    <Box
      display="flex"
      flexDirection="column"
      flexGrow={1}
      sx={{
        height: '94%',
        width: '100%',
        position: 'absolute',
        backgroundColor: paperBackground
      }}
    >
      <PinnedChatMessages />
      <ChatFeed />
      <ChatInput />
    </Box>
  );
}
