import { Box, Stack } from '@mui/material';
import { ChatMessage } from './chat-message';
import Chance from 'chance';

const chance = new Chance();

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
        <Stack direction="column" spacing={2} sx={{ my: 1 }}>
          <ChatMessage gender={chance.gender()} />
          <ChatMessage gender={chance.gender()} />
          <ChatMessage gender={chance.gender()} />
          <ChatMessage gender={chance.gender()} />
          <ChatMessage gender={chance.gender()} />
          <ChatMessage gender={chance.gender()} />
          <ChatMessage gender={chance.gender()} />
          <ChatMessage gender={chance.gender()} />
          <ChatMessage gender={chance.gender()} />
          <ChatMessage gender={chance.gender()} />
          <ChatMessage gender={chance.gender()} />
          <ChatMessage gender={chance.gender()} />
        </Stack>
      </Box>
  );
}
