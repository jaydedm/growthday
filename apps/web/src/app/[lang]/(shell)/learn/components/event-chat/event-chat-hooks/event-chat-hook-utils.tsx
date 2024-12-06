import { useQueryClient } from '@tanstack/react-query';
import { EventChatMessage } from '../types';
import { RefObject, useCallback } from 'react';
import { VirtuosoMessageListMethods } from '@virtuoso.dev/message-list';
import { truncateVirtuoso } from '../event-chat-helpers';

export function useUpdateDeleteStateWithVirtuoso(
  messageListRef: RefObject<VirtuosoMessageListMethods<EventChatMessage, {}>>
) {
  const queryClient = useQueryClient();

  return useCallback(
    (deletedMessageId: string | undefined, roomId: string) => {
      queryClient.setQueryData(
        ['chatRoomPinnedMessages', roomId],
        (oldPinned: any) => {
          if (!oldPinned) return { items: [] };
          return {
            ...oldPinned,
            items: oldPinned.items.filter(
              (message: EventChatMessage) => message.id !== deletedMessageId
            )
          };
        }
      );

      if (messageListRef.current?.data) {
        messageListRef.current.data.findAndDelete(
          (item: EventChatMessage) => item.id === deletedMessageId
        );
      }
    },
    [messageListRef, queryClient]
  );
}

export function useUpdateMessageStateWithVirtuoso(
  messageListRef: RefObject<VirtuosoMessageListMethods<EventChatMessage, {}>>
) {
  return useCallback(
    (updatedMessage: EventChatMessage) => {
      if (messageListRef?.current?.data) {
        messageListRef.current.data.map((item: EventChatMessage) => {
          if (item.id === updatedMessage.id) {
          }
          return item.id === updatedMessage.id
            ? { ...item, ...updatedMessage }
            : item;
        });
      }
    },
    [messageListRef]
  );
}

export function useAddMessageToStateWithVirtuoso(
  messageListRef: RefObject<VirtuosoMessageListMethods<EventChatMessage, {}>>,
  setUnseenMessages: React.Dispatch<React.SetStateAction<number>>,
  liveState: string
) {
  return useCallback(
    (newMessage: EventChatMessage) => {
      if (messageListRef.current?.data) {
        const existingMessage = messageListRef.current.data.find(
          (item: EventChatMessage) =>
            (item.id && item.id === newMessage.id) ||
            (!item.id &&
              item.content === newMessage.content &&
              item.owner === newMessage.owner &&
              !!item.placeholderId)
        );

        if (!existingMessage) {
          if (liveState === 'LIVE') {
            truncateVirtuoso(messageListRef);
          }
          messageListRef.current.data.append(
            [newMessage],
            ({ atBottom, scrollInProgress }) => {
              if (atBottom || scrollInProgress) {
                return 'instant';
              } else {
                setUnseenMessages((val) => val + 1);
                return false;
              }
            }
          );
        } else {
          messageListRef.current.data.map((item: EventChatMessage) => {
            if (item.placeholderId && item.content === newMessage.content) {
              return newMessage;
            } else {
              return item;
            }
          });
        }
      }
    },
    [messageListRef, setUnseenMessages, liveState]
  );
}
