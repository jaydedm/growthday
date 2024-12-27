import { useGraphqlClient } from '@/libs/amplify/client';
import { snackbarStore } from '@/stores/snackbar-store';
import { useLingui } from '@lingui/react';
import { useQueryClient } from '@tanstack/react-query';
import { VirtuosoMessageListMethods } from '@virtuoso.dev/message-list';
import { RefObject, useEffect } from 'react';
import {
  onCreateMessageSubscription,
  onDeleteMessageSubscription,
  onUpdateChatRoom,
  onUpdateMessageSubscription
} from '../event-chat-graphql';
import { useGetPinnedChatQueryKey } from '../event-chat-helpers';
import {
  EventChatMessage,
  OnCreateMessageSubscriptionResponse,
  OnDeleteMessageSubscriptionResponse,
  OnUpdateChatRoomSubscriptionResponse,
  OnUpdateMessageSubscriptionResponse
} from '../types';
import {
  useAddMessageToStateWithVirtuoso,
  useUpdateDeleteStateWithVirtuoso,
  useUpdateMessageStateWithVirtuoso
} from './event-chat-hook-utils';

export const useMessageSubscription = (
  roomId: string,
  messageListRef: RefObject<VirtuosoMessageListMethods<EventChatMessage, {}>>,
  setUnseenMessages: React.Dispatch<React.SetStateAction<number>>,
  liveState: string
) => {
  const graphqlClient = useGraphqlClient();
  const queryClient = useQueryClient();
  const { i18n } = useLingui();

  const addMessageToState = useAddMessageToStateWithVirtuoso(
    messageListRef,
    setUnseenMessages,
    liveState
  );

  useEffect(() => {
    if (!roomId) return;
    const subscription = graphqlClient.graphql({
      query: onCreateMessageSubscription,
      variables: { roomId }
    }) as {
      subscribe: (callbacks: {
        next: (response: { data: OnCreateMessageSubscriptionResponse }) => void;
        error: (error: any) => void;
      }) => { unsubscribe: () => void };
    };

    const sub = subscription.subscribe({
      next: ({ data }) => {
        const newMessage = data.onCreateMessage;
        if (newMessage.pinnedState === 'PINNED') {
          queryClient.setQueryData(
            ['chatRoomPinnedMessages', roomId],
            (oldPinned: any) => {
              if (!oldPinned) return { items: [] };

              const updatedItems = oldPinned.items.map(
                (message: EventChatMessage) =>
                  message.placeholderId &&
                  message.owner === newMessage.owner &&
                  message.content === newMessage.content
                    ? newMessage
                    : message
              );

              const isMessageReplaced = updatedItems.some(
                (message: EventChatMessage) => message.id === newMessage.id
              );

              if (!isMessageReplaced) {
                updatedItems.unshift(newMessage);
              }

              return {
                ...oldPinned,
                items: updatedItems
              };
            }
          );
        }
        addMessageToState(newMessage);
      },
      error: (error) => {
        console.error('Subscription error:', error);
        snackbarStore.set.create(
          'error',
          i18n.t({
            id: 'chat.hooks.subscription.Create-Message-Subscription-Error',
            message:
              'There was an error linking to our live chat message service.'
          })
        );
      }
    });

    return () => {
      sub.unsubscribe();
    };
  }, [roomId, i18n, graphqlClient, addMessageToState, queryClient]);
};

export const useOnUpdateMessageSubscription = (
  roomId: string,
  messageListRef: RefObject<VirtuosoMessageListMethods<EventChatMessage, {}>>
) => {
  const graphqlClient = useGraphqlClient();
  const queryClient = useQueryClient();
  const pinnedMessageQueryKey = useGetPinnedChatQueryKey();
  const { i18n } = useLingui();

  const updateMessageState = useUpdateMessageStateWithVirtuoso(messageListRef);

  useEffect(() => {
    if (!roomId) return;

    const subscription = graphqlClient.graphql({
      query: onUpdateMessageSubscription,
      variables: {
        roomId
      }
    }) as {
      subscribe: (callbacks: {
        next: (response: { data: OnUpdateMessageSubscriptionResponse }) => void;
        error: (error: any) => void;
      }) => { unsubscribe: () => void };
    };

    const sub = subscription.subscribe({
      next: ({ data }) => {
        const updatedMessage = data.onUpdateMessage;
        queryClient.setQueryData(
          ['chatRoomPinnedMessages', roomId],
          (oldPinnedData: any) => {
            if (!oldPinnedData) return { items: [] };
            const { items } = oldPinnedData;

            const itemsWithoutUnpinnedMessages = items.filter(
              (message: EventChatMessage) =>
                !(
                  message.id === updatedMessage.id &&
                  updatedMessage.pinnedState === 'UNPINNED'
                )
            );
  
            if (updatedMessage.pinnedState === 'UNPINNED') {
              return {
                ...oldPinnedData,
                items: itemsWithoutUnpinnedMessages
              };
            }
  
            let updateOptimisticItems = itemsWithoutUnpinnedMessages.map(
              (message: EventChatMessage) =>
                message.placeholderId &&
                message.owner === updatedMessage.owner &&
                message.content === updatedMessage.content
                  ? updatedMessage
                  : message
            );
  
            let updatedItems = updateOptimisticItems.map(
              (message: EventChatMessage) =>
                message.id === updatedMessage.id 
                  ? updatedMessage
                  : message
            );
  
            if (
              updatedMessage.pinnedState === 'PINNED' &&
              !updatedItems.some(
                (message: EventChatMessage) => message.id === updatedMessage.id
              )
            ) {
              updatedItems.unshift(updatedMessage);
              updatedItems.sort(
                (a: EventChatMessage, b: EventChatMessage) =>
                  b.mediaPosition! - a.mediaPosition!
              );
            }
  
            return {
              ...oldPinnedData,
              items: updatedItems
            };
          }
        );
        updateMessageState(updatedMessage);
      },
      error: (error) => {
        snackbarStore.set.create(
          'error',
          i18n.t({
            id: 'chat.hooks.subscriptions.Update-Message-Subscription-Error',
            message:
              'There was an error linking to our service that receives message edit updates.'
          })
        );
        console.error('error:', error);
      }
    });
    return () => {
      sub.unsubscribe();
    };
  }),
    [roomId, graphqlClient, messageListRef, i18n];
};

export const useOnDeleteMessageSubscription = (
  roomId: string,
  messageListRef: RefObject<VirtuosoMessageListMethods<EventChatMessage, {}>>
) => {
  const graphqlClient = useGraphqlClient();
  const queryClient = useQueryClient();
  const pinnedMessageQueryKey = useGetPinnedChatQueryKey();
  const updateDeleteState = useUpdateDeleteStateWithVirtuoso(messageListRef);
  const { i18n } = useLingui();

  useEffect(() => {
    if (!roomId) return;

    const subscription = graphqlClient.graphql({
      query: onDeleteMessageSubscription,
      variables: {
        roomId
      }
    }) as {
      subscribe: (callbacks: {
        next: (response: { data: OnDeleteMessageSubscriptionResponse }) => void;
        error: (error: any) => void;
      }) => { unsubscribe: () => void };
    };

    const sub = subscription.subscribe({
      next: ({ data }) => {
        const deletedMessage = data.onDeleteMessage;
        updateDeleteState(deletedMessage.id, roomId);
        queryClient.setQueryData(
          ['chatRoomPinnedMessages', roomId],
          (oldPinned: any) => {
            if (!oldPinned) return { items: [] };
            return {
              ...oldPinned,
              items: oldPinned.items.filter(
                (message: EventChatMessage) => message.id !== deletedMessage.id
              )
            };
          }
        );
      },
      error: (error) => {
        console.error('Error with message subscription:', error);
        snackbarStore.set.create(
          'error',
          i18n.t({
            id: 'chat.hooks.subscriptions.Delete-Message-Subscription-Error',
            message:
              'There was an error linking to our service that receives message delete updates.'
          })
        );
      }
    });
    return () => {
      sub.unsubscribe();
    };
  }),
    [roomId, graphqlClient, messageListRef, i18n];
};

export const useOnUpdateChatRoomSubscription = (roomId: string) => {
  const graphqlClient = useGraphqlClient();
  const queryClient = useQueryClient();
  const { i18n } = useLingui();

  useEffect(() => {
    if (!roomId) return;

    const subscription = graphqlClient.graphql({
      query: onUpdateChatRoom,
      variables: {
        roomId
      }
    }) as {
      subscribe: (callbacks: {
        next: (response: {
          data: OnUpdateChatRoomSubscriptionResponse;
        }) => void;
        error: (error: any) => void;
      }) => { unsubscribe: () => void };
    };

    const sub = subscription.subscribe({
      next: ({ data }) => {
        queryClient.invalidateQueries({ queryKey: ['chatRoomDetails'] });
      },
      error: (error) => {
        console.error('Error with message subscription:', error);
        snackbarStore.set.create(
          'error',
          i18n.t({
            id: 'chat.hooks.subscriptions.On-Update-Chat-Room-Subscription-Error',
            message:
              'There was an error linking to our service that receives chat room updates.'
          })
        );
      }
    });
    return () => {
      sub.unsubscribe();
    };
  }, [roomId, graphqlClient, i18n, queryClient]);
};
