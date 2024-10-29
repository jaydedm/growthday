import { chatStore } from '@/stores/chat-store';
import { Virtualizer } from '@tanstack/react-virtual';
import { RefObject, useEffect, useState } from 'react';

export function useScrollToBottomOnInitialLoad(
  virtualizer: Virtualizer<HTMLDivElement, Element>,
  messagesLength: number
) {
  const [initialScrollBottomTriggered, setInitialScrollBottomTriggered] =
    useState(false);

  useEffect(() => {
    if (!initialScrollBottomTriggered && messagesLength) {
      virtualizer.scrollToIndex(messagesLength - 1, { behavior: 'auto' });
      setInitialScrollBottomTriggered(true);
    }
  }, [messagesLength, initialScrollBottomTriggered, virtualizer]);
}

export const useScrollListenerToTrackIfAtBottom = (
  parentRef: RefObject<HTMLDivElement>,
) => {
  useEffect(() => {
    const scrollElement = parentRef.current;
    if (!scrollElement) return;

    const handleScroll = () => {
      const atBottom =
        scrollElement.scrollTop + scrollElement.clientHeight >=
        scrollElement.scrollHeight;
      chatStore.set.isAtBottom(atBottom)
    };

    scrollElement.addEventListener('scroll', handleScroll);
    return () => scrollElement.removeEventListener('scroll', handleScroll);
  }, [parentRef]);
};

export function useAutoScrollOnNewMessageAtBottom(
  virtualizer: Virtualizer<HTMLDivElement, Element>,
  messages: any[]
) {
  useEffect(() => {
    if (chatStore.get.isAtBottom()) {
      virtualizer.scrollToIndex(messages.length - 1, { behavior: 'auto' });
    }
  }, [messages.length, virtualizer]);
}
