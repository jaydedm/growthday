import { useQueryClient } from '@tanstack/react-query';
import { EventChatMessage } from '../types';
import { RefObject } from 'react';
import { VirtuosoMessageListMethods } from '@virtuoso.dev/message-list';
import { produce } from 'immer';

export function useUpdateDeleteStateWithVirtuoso(
  messageListRef: RefObject<VirtuosoMessageListMethods<EventChatMessage, {}>>
) {
  const queryClient = useQueryClient();

  return (deletedMessageId: string | undefined, roomId: string) => {
    queryClient.setQueryData(['chatRoomMessages', roomId], (old: any) => {
      if (!old) return old;
      return {
        ...old,
        pages: old.pages.map((page: any) => ({
          ...page,
          items: page.items.filter(
            (message: EventChatMessage) => message.id !== deletedMessageId
          )
        }))
      };
    });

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
  };
}

export function useUpdateMessageStateWithVirtuoso(
  messageListRef: RefObject<VirtuosoMessageListMethods<EventChatMessage, {}>>
) {
  const queryClient = useQueryClient();

  return (updatedMessage: EventChatMessage, roomId: string) => {
    queryClient.setQueryData(['chatRoomMessages', roomId], (old: any) => {
      if (!old) return old;
      return {
        ...old,
        pages: old.pages.map((page: any) => ({
          ...page,
          items: page.items.map((message: EventChatMessage) =>
            message.id === updatedMessage.id
              ? { ...message, ...updatedMessage }
              : message
          )
        }))
      };
    });

    queryClient.setQueryData(
      ['chatRoomPinnedMessages', roomId],
      (oldPinned: any) => {
        if (!oldPinned) return { items: [] };

        const messageExistsInPinned = oldPinned.items.some(
          (message: EventChatMessage) => message.id === updatedMessage.id
        );

        if (updatedMessage.pinnedState === 'PINNED') {
          if (messageExistsInPinned) {
            return {
              ...oldPinned,
              items: oldPinned.items.map((message: EventChatMessage) =>
                message.id === updatedMessage.id
                  ? { ...message, ...updatedMessage }
                  : message
              )
            };
          } else {
            return {
              ...oldPinned,
              items: [...oldPinned.items, updatedMessage]
            };
          }
        } else if (
          updatedMessage.pinnedState === 'UNPINNED' &&
          messageExistsInPinned
        ) {
          return {
            ...oldPinned,
            items: oldPinned.items.filter(
              (message: EventChatMessage) => message.id !== updatedMessage.id
            )
          };
        }

        return oldPinned;
      }
    );

    if (messageListRef?.current?.data) {
      messageListRef.current.data.map((item: EventChatMessage) =>
        item.id === updatedMessage.id ? { ...item, ...updatedMessage } : item
      );
    }
  };
}

export function useAddMessageToStateWithVirtuoso(
  messageListRef: RefObject<VirtuosoMessageListMethods<EventChatMessage, {}>>,
  setUnseenMessages: React.Dispatch<React.SetStateAction<number>>
) {
  const queryClient = useQueryClient();

  return (newMessage: EventChatMessage, roomId: string) => {
    queryClient.setQueryData(['chatRoomMessages', roomId], (oldData: any) => {
      if (!oldData) return;

      const messageAlreadyExists = oldData.pages.some((page: any) =>
        page.items.some(
          (msg: EventChatMessage) =>
            (msg.id && msg.id === newMessage.id) ||
            (!msg.id &&
              msg.content === newMessage.content &&
              msg.owner === newMessage.owner &&
              msg.placeholderId)
        )
      );

      if (messageAlreadyExists) {
        return oldData;
      }


      return produce(oldData, (draft: any) => {
        draft.pages[0].items.push(newMessage);
      });
    });

    if (messageListRef.current?.data) {
      const existingMessage = messageListRef.current.data.find(
        (item: EventChatMessage) => (item.id && item.id === newMessage.id) ||
        (!item.id &&
          item.content === newMessage.content &&
          item.owner === newMessage.owner &&
          !!item.placeholderId)
      );

      if (!existingMessage) {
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
      }
    }
  };
}
