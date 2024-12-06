'use client';
import { chatStore } from '@/stores/chat-store';
import { snackbarStore } from '@/stores/snackbar-store';
import { useLingui } from '@lingui/react';
import { useQueryClient } from '@tanstack/react-query';
import {
  ListScrollLocation,
  VirtuosoMessageList,
  VirtuosoMessageListLicense,
  VirtuosoMessageListMethods
} from '@virtuoso.dev/message-list';
import { useParams } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useGetRoomId } from '../event-chat-helpers';
import {
  useGetInitialChatRoomMessages,
  useGetInitialChatRoomPinnedMessages
} from '../event-chat-hooks/event-chat-async-hooks';
import {
  useMessageSubscription,
  useOnDeleteMessageSubscription,
  useOnUpdateMessageSubscription
} from '../event-chat-hooks/event-chat-subscription-hooks';
import { EventChatMessage } from '../types';
import { ChatInput } from './chat-input';
import { ChatMessage } from './chat-message';
import {
  EmptyPlaceholder,
  Header,
  StickyFooter
} from './virtuoso-message-list-components';
import { useGetEntity } from '@/api/entities/use-get-entity';

const licenseKey = process.env.NEXT_PUBLIC_VIRTUOSO_LICENSE_KEY as string;

function ChatFeed() {
  const messageListRef =
    useRef<VirtuosoMessageListMethods<EventChatMessage, {}>>(null);
  const firstMessageId = useRef<string | null | undefined>(null);
  const [context, setContext] = useState(false);
  const [loadingNewer, setLoadingNewer] = useState(false);
  const [unseenMessages, setUnseenMessages] = useState(0);
  const queryClient = useQueryClient();

  const [initiallyLoaded, setInitiallyLoaded] = useState(false);

  const params = useParams<{ slug: string }>();
  const slugId = params.slug;
  const roomId = useGetRoomId();

  const { data: event } = useGetEntity({ id: slugId });
  const { data: pinnedChats } = useGetInitialChatRoomPinnedMessages(roomId);

  const {
    data: initialChatMessages,
    isFetched,
    fetchNextPage,
    hasNextPage
  } = useGetInitialChatRoomMessages(roomId);

  const { i18n } = useLingui();

  const onScroll = useCallback(
    async (location: ListScrollLocation) => {
      if (location.bottomOffset < 100) {
        setUnseenMessages(0);
      }
      if (
        location.listOffset > -100 &&
        !loadingNewer &&
        firstMessageId.current &&
        hasNextPage
      ) {
        setLoadingNewer(true);
        try {
          if (event?.liveState !== 'LIVE') {
            const result = await fetchNextPage();
            let newMessages: EventChatMessage[] = [];
            if (result?.data) {
              newMessages =
                result?.data.pages[result?.data.pages.length - 1].items;
            }

            if (newMessages.length) {
              firstMessageId.current = newMessages[0].id;
              messageListRef.current?.data.prepend(newMessages);
            }
          }
        } catch (error) {
          console.error('Error fetching new page:', error);
          snackbarStore.set.create(
            'error',
            i18n.t({
              id: 'Fetch-Next-Live-Event-Message-Page-Error',
              message:
                'There was an error attempting to fetch the next page of chat messages.'
            })
          );
        } finally {
          setLoadingNewer(false);
        }
      }
    },
    [loadingNewer, fetchNextPage, hasNextPage, i18n, event?.liveState]
  );

  useMessageSubscription(roomId, messageListRef, setUnseenMessages, event?.liveState ?? '');
  useOnUpdateMessageSubscription(roomId, messageListRef);
  useOnDeleteMessageSubscription(roomId, messageListRef);

  useEffect(() => {
    if (initialChatMessages?.pages[0]?.items?.length && !initiallyLoaded) {
      messageListRef.current?.data.append(
        initialChatMessages?.pages[0].items as any,
        true
      );
      firstMessageId.current = initialChatMessages?.pages[0].items[0].id;
      setContext(true);
      setInitiallyLoaded(true);
    } else if (
      initialChatMessages?.pages[0]?.items?.length &&
      initiallyLoaded
    ) {
      messageListRef.current?.data.replace(
        initialChatMessages?.pages[0].items as any,
        {
          initialLocation: { index: 'LAST' }
        }
      );
    }
    if (isFetched) {
      setContext(true);
      setInitiallyLoaded(true);
    }
  }, [initialChatMessages, initiallyLoaded, isFetched]);

  useEffect(() => {
    queryClient.invalidateQueries({ queryKey: ['chatRoomMessages', roomId] });
  }, [roomId, queryClient]);

  useEffect(() => {
    chatStore.set.messageListRef(messageListRef);
  }, [messageListRef]);

  return (
    <>
      <VirtuosoMessageListLicense licenseKey={licenseKey}>
        <VirtuosoMessageList<EventChatMessage, {}>
          StickyFooter={StickyFooter}
          Header={Header}
          onScroll={onScroll}
          context={{
            context,
            loadingNewer,
            unseenMessages,
            messageListRef,
            initiallyLoaded,
            setUnseenMessages
          }}
          style={{
            height: '100%',
            overflow: 'auto',
            marginTop: pinnedChats?.items?.length ? '56px' : undefined
          }}
          ref={messageListRef}
          initialData={initialChatMessages?.pages[0].items}
          computeItemKey={({ data }) =>
            data.id ? data.id : `${self.crypto.randomUUID()}-OptimisticTempKey`
          }
          EmptyPlaceholder={EmptyPlaceholder}
          ItemContent={ChatMessage}
          initialLocation={{ index: 'LAST', align: 'end' }}
        />
      </VirtuosoMessageListLicense>
      <ChatInput slugId={slugId} messageListRef={messageListRef} />
    </>
  );
}

export default ChatFeed;
