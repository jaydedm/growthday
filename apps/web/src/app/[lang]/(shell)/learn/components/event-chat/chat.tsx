'use client';
import { useTheme } from '@mui/material';
import Box from '@mui/material/Box';
import { ChatFeed } from './chat-feed';
import { ChatInput } from './chat-input';
import { PinnedChatMessages } from './chat-pinned';

interface LiveChatProps {
  slugId: string
}

export function LiveChat({slugId}: LiveChatProps) {
  return (
    <Box
      display="flex"
      flexDirection="column"
      flexGrow={1}
      sx={{
        height: '94%',
        width: '100%',
        position: 'absolute',
        backgroundColor: "var(--mui-palette-background-paper)",
        backgroundImage: "var(--mui-overlays-1)"
      }}
    >
      <PinnedChatMessages />
      <ChatFeed />
      <ChatInput slugId={slugId} />
    </Box>
  );
}
