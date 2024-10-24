'use client';

import { Box, Stack } from '@mui/material';
import { useParams } from 'next/navigation';
import { ChatMessage } from './chat-message';
import {
  useChatRoomDetails,
  useGetInitialChatRoomMessages,
  useMessageSubscription
} from './event-chat-hooks';

export function ChatFeed() {
  const params = useParams<{ slug: string }>();
  const slugId = params.slug;
  const { data: chatRoomDetails } = useChatRoomDetails(slugId);
  const roomId = chatRoomDetails?.[0]?.id ?? '';
  const { data: initialChatMessages } = useGetInitialChatRoomMessages(roomId);
  useMessageSubscription(roomId);
  return (
    <Box
      sx={{
        px: 2,
        pt: 8,
        overflowY: 'scroll',
        overscrollBehavior: 'contain',
        height: '100%'
      }}
    >
      <Stack direction="column" spacing={2} sx={{ my: 1 }}>
        {initialChatMessages?.pages[0].items.map((message) => {
          return (
            <ChatMessage
              key={`${message?.author?.displayName}-${message?.createdAt}`}
              message={message}
            />
          );
        })}
      </Stack>
    </Box>
  );
}
