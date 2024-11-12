import { useGraphqlClient } from '@/libs/amplify/client';
import {
  EventChatMessage,
  OnCreateMessageSubscriptionResponse,
  OnDeleteMessageSubscriptionResponse,
  OnUpdateChatRoomSubscriptionResponse,
  OnUpdateMessageSubscriptionResponse
} from '../types';
import { useQueryClient } from '@tanstack/react-query';
import { RefObject, useEffect } from 'react';
import { produce } from 'immer';
import {
  onCreateMessageSubscription,
  onDeleteMessageSubscription,
  onUpdateChatRoom,
  onUpdateMessageSubscription
} from '../event-chat-graphql';
import { VirtuosoMessageListMethods } from '@virtuoso.dev/message-list';
import { snackbarStore } from '@/stores/snackbar-store';
import { useLingui } from '@lingui/react';
import { useGetPinnedChatQueryKey } from '../event-chat-helpers';

export const useMessageSubscription = (
  roomId: string,
  onNewMessage: (newMessage: EventChatMessage) => void
) => {
  const graphqlClient = useGraphqlClient();
  const queryClient = useQueryClient();
  const { i18n } = useLingui();

  useEffect(() => {
    if (!roomId) return;

    const subscription = graphqlClient.graphql({
      query: onCreateMessageSubscription,
      variables: {
        roomId
      }
    }) as {
      subscribe: (callbacks: {
        next: (response: { data: OnCreateMessageSubscriptionResponse }) => void;
        error: (error: any) => void;
      }) => { unsubscribe: () => void };
    };

    const sub = subscription.subscribe({
      next: ({ data }) => {
        const newMessage = data.onCreateMessage;

        queryClient.setQueryData(
          ['chatRoomMessages', roomId],
          (oldData: any) => {
            if (!oldData) return;

            const messageAlreadyExists = oldData.pages[0].items.some(
              (msg: any) =>
                msg.content === newMessage.content &&
                msg.owner === newMessage.owner
            );

            if (messageAlreadyExists) {
              return oldData;
            }

            const updatedData = produce(oldData, (draft: any) => {
              draft.pages[0].items = [...draft.pages[0].items, newMessage];
            });

            return updatedData;
          }
        );
        onNewMessage(newMessage);
      },
      error: (error) => {
        console.error('error:', error);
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
  }, [roomId, graphqlClient, queryClient, onNewMessage, i18n]);
};

export const useOnUpdateMessageSubscription = (
  roomId: string,
  messageListRef: RefObject<VirtuosoMessageListMethods<EventChatMessage, {}>>
) => {
  const graphqlClient = useGraphqlClient();
  const queryClient = useQueryClient();
  const pinnedMessageQueryKey = useGetPinnedChatQueryKey();
  const { i18n } = useLingui();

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
        queryClient.invalidateQueries({queryKey: pinnedMessageQueryKey})
        if (messageListRef.current?.data) {
          messageListRef.current?.data.map((item: EventChatMessage) =>
            item.id === updatedMessage.id
              ? { ...item, content: updatedMessage.content }
              : item
          );
        }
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
        queryClient.invalidateQueries({queryKey: pinnedMessageQueryKey})
        if (messageListRef.current?.data) {
          messageListRef.current?.data.findAndDelete(
            (item: EventChatMessage) => item.id === deletedMessage.id
          );
        }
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
        next: (response: { data: OnUpdateChatRoomSubscriptionResponse }) => void;
        error: (error: any) => void;
      }) => { unsubscribe: () => void };
    };

    const sub = subscription.subscribe({
      next: ({ data }) => {
        queryClient.invalidateQueries({queryKey: ["chatRoomDetails"]})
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
  }),
    [roomId, graphqlClient, i18n];
};
