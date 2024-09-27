import { Box, Stack } from '@mui/material';
import { ChatMessage } from './chat-message';

export function ChatFeed() {
  return (
    <Box
      sx={{
        px: 2,
        pt: 8,
        overflowY: 'scroll',
        overscrollBehavior: 'contain'
      }}
    >
      {/* mock chat messages */}
      <Stack direction="column" spacing={2} sx={{ mt: 1 }}>
        <ChatMessage />
        <ChatMessage />
        <ChatMessage />
        <ChatMessage />
        <ChatMessage />
        <ChatMessage />
        <ChatMessage />
        <ChatMessage />
        <ChatMessage />
        <ChatMessage />
        <ChatMessage />
        <ChatMessage />
      </Stack>
    </Box>
  );
}
