'use client';
import Box from '@mui/material/Box';
import { ChatFeed } from './chat-feed';
import { ChatInput } from './chat-input';
import { PinnedChatMessages } from './chat-pinned';
import { Chip, useTheme } from '@mui/material';
import { useEffect, useRef } from 'react';
import { chatStore } from '@/stores/chat-store';
import { useLingui } from '@lingui/react';
import VirtuosoChatFeed from './virtuoso-chat-feed';

interface LiveChatProps {
  slugId: string;
}
export function LiveChat({ slugId }: LiveChatProps) {
  const theme = useTheme();
  const { i18n } = useLingui();
  const hasPendingNewMessage = chatStore.use.hasPendingNewMessage();

  const scrollToIndexRef = useRef<{ scrollToIndex: () => void } | null>(null);

  const handleManualScroll = () => {
    if (scrollToIndexRef.current) {
      scrollToIndexRef.current.scrollToIndex();
    }
  };

  function handleClick() {
    handleManualScroll();
    chatStore.set.hasPendingNewMessage(false);
  }

  function handleDelete() {
    chatStore.set.hasPendingNewMessage(false);
  }

  const RenderChip = () => {
    if (!hasPendingNewMessage) return null;
    return (
      <Chip
        label={i18n.t({
          id: 'learn.event.view-latest-message',
          message: 'View Latest Message'
        })}
        key={hasPendingNewMessage ? 'active-chip' : 'inactive-chip'}
        onClick={handleClick}
        onDelete={handleDelete}
        sx={{ backgroundColor: theme.palette.secondary.main }}
      />
    );
  };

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
        height: '94%',
        width: '100%',
        position: 'absolute',
        backgroundColor: 'var(--mui-palette-background-paper)',
        backgroundImage: 'var(--mui-overlays-1)'
      }}
    >
      <PinnedChatMessages />
      {/* <ChatFeed ref={scrollToIndexRef} /> */}
      <VirtuosoChatFeed/>
      {/* <RenderChip /> */}
      {/* <ChatInput slugId={slugId} /> */}
    </Box>
  );
}
