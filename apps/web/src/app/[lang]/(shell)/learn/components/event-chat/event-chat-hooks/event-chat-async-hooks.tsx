import { useGraphqlClient } from '@/libs/amplify/client';
import { snackbarStore } from '@/stores/snackbar-store';
import { useLingui } from '@lingui/react';
import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient
} from '@tanstack/react-query';
import { VirtuosoMessageListMethods } from '@virtuoso.dev/message-list';
import { GraphQLResult } from 'aws-amplify/api';
import { RefObject } from 'react';
import {
  banUser,
  deleteMessage,
  listMessageByRoomIdAndMediaPositionQuery,
  listMessageByRoomIdAndPinnedState,
  updateMessage
} from '../event-chat-graphql';
import { useGetPinnedChatQueryKey } from '../event-chat-helpers';
import { EventChatMessage } from '../types';
import {
  useUpdateDeleteStateWithVirtuoso,
  useUpdateMessageStateWithVirtuoso
} from './event-chat-hook-utils';

export const useChatRoomDetails = (slugId: string) => {
  const graphqlClient = useGraphqlClient();
  const { i18n } = useLingui();
  return useQuery({
    queryKey: ['chatRoomDetails', slugId],
    queryFn: async () => {
      const { data, errors } =
        await graphqlClient.models.ChatRoom.listChatRoomsByEntity({
          entityId: slugId
        });
      if (errors?.length) {
        const errorMessage = errors.map((error) => error.message).join(', ');
        console.error('error:', errorMessage);
        snackbarStore.set.create(
          'error',
          i18n.t({
            id: 'chat.hooks.List-ChatRooms-Error',
            message: 'There was an error getting your chat room information.'
          })
        );
      }
      return data;
    },
    staleTime: 1000 * 60 * 5,
    enabled: !!slugId
  });
};

export const useGetInitialChatRoomMessages = (roomId: string) => {
  const graphqlClient = useGraphqlClient();
  const { i18n } = useLingui();

  return useInfiniteQuery({
    queryKey: ['chatRoomMessages', roomId],
    queryFn: async ({ pageParam }: { pageParam?: string | null }) => {
      const { data, errors } = (await graphqlClient.graphql({
        query: listMessageByRoomIdAndMediaPositionQuery,
        variables: {
          roomId,
          sortDirection: 'DESC',
          nextToken: pageParam || null
        }
      })) as GraphQLResult<{
        listMessageByRoomIdAndMediaPosition: {
          items: EventChatMessage[];
          nextToken: string | null;
        };
      }>;

      if (errors?.length) {
        const errorMessage = errors.map((error) => error.message).join(', ');
        snackbarStore.set.create(
          'error',
          i18n.t({
            id: 'chat.hooks.Get-Initial-ChatRoom-Messages-Error',
            message:
              'There was an error loading the initial messages in the chat room.'
          })
        );
        throw new Error(`GraphQL Error: ${errorMessage}`);
      }

      const messageData = data?.listMessageByRoomIdAndMediaPosition;

      if (!messageData) {
        throw new Error('No message data returned from GraphQL query.');
      }

      const sortedMessages = [...messageData.items].reverse();
      sortedMessages.sort((a, b) => {
        if (a.mediaPosition === b.mediaPosition) {
          return (
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
          );
        }
        return 0;
      });

      return {
        items: sortedMessages,
        nextToken: messageData.nextToken
      };
    },
    getNextPageParam: (lastPage) => lastPage?.nextToken ?? null,
    staleTime: 1000 * 60 * 5,
    enabled: !!roomId,
    initialPageParam: null
  });
};

export const useGetInitialChatRoomPinnedMessages = (
  roomId: string | undefined
) => {
  const graphqlClient = useGraphqlClient();
  const { i18n } = useLingui();

  return useQuery({
    queryKey: ['chatRoomPinnedMessages', roomId],
    queryFn: async () => {
      const { data, errors } = (await graphqlClient.graphql({
        query: listMessageByRoomIdAndPinnedState,
        variables: {
          roomId,
          sortDirection: 'DESC'
        }
      })) as GraphQLResult<{
        listMessageByRoomIdAndPinnedState: {
          items: EventChatMessage[];
        };
      }>;

      if (errors?.length) {
        const errorMessage = errors.map((error) => error.message).join(', ');
        snackbarStore.set.create(
          'error',
          i18n.t({
            id: 'chat.hooks.Get-Initial-ChatRoom-Pinned-Messages-Error',
            message:
              'There was an error loading the initial pinned messages in the chat room.'
          })
        );
        throw new Error(`GraphQL Error: ${errorMessage}`);
      }

      const messageData = data?.listMessageByRoomIdAndPinnedState;

      if (!messageData) {
        throw new Error('No message data returned from GraphQL query.');
      }

      return {
        items: messageData.items.reverse()
      };
    },
    staleTime: 1000 * 60 * 5,
    enabled: !!roomId
  });
};

export function useAddChatMessageMutation() {
  const queryClient = useQueryClient();
  const graphQl = useGraphqlClient();
  const { i18n } = useLingui();
  const pinnedChatQueryKey = useGetPinnedChatQueryKey();
  return useMutation({
    mutationFn: async (chatMessage: EventChatMessage) => {
      const { placeholderId, ...messageToSend } = chatMessage;
      const response = await graphQl.mutations.addMessage(messageToSend as any);
      return response;
    },
    onMutate: (newMessage: EventChatMessage) => {
      if (newMessage.pinnedState === 'PINNED') {
        queryClient.setQueryData(pinnedChatQueryKey, (oldData: any) => {
          if (!oldData) return;
          return {
            ...oldData,
            items: [newMessage, ...oldData.items]
          };
        });
      }
    },
    onError: (error) => {
      console.error('error:', error);
      snackbarStore.set.create(
        'error',
        i18n.t({
          id: 'chat.hooks.reate-Message-Error',
          message: 'There was an error attempting to post your message.'
        })
      );
    }
  });
}

export function useEditMessageMutation(
  messageListRef: RefObject<VirtuosoMessageListMethods<EventChatMessage, {}>>,
  roomId: string
) {
  const graphqlClient = useGraphqlClient();
  const queryClient = useQueryClient();
  const { i18n } = useLingui();

  const updateMessageState = useUpdateMessageStateWithVirtuoso(messageListRef);

  return useMutation({
    mutationFn: async ({
      messageToUpdate,
      isOnlyPinning
    }: {
      messageToUpdate: EventChatMessage;
      isOnlyPinning: Boolean;
    }) => {
      const { id, content, pinnedState } = messageToUpdate;
      const isEdited = isOnlyPinning ? false : true;
      const response = await graphqlClient.graphql({
        query: updateMessage,
        variables: {
          id,
          content,
          roomId,
          isEdited,
          pinnedState
        }
      });
      return response;
    },
    onMutate: async ({
      messageToUpdate
    }: {
      messageToUpdate: EventChatMessage;
    }) => {
      const originalMessage = messageListRef?.current?.data.find(
        (item: EventChatMessage) => item.id === messageToUpdate.id
      );
      queryClient.setQueryData(
        ['chatRoomPinnedMessages', roomId],
        (oldPinnedData: any) => {
          if (!oldPinnedData) return { items: [] };

          const { items } = oldPinnedData;

          const itemsWithoutUnpinnedMessages = items.filter(
            (message: EventChatMessage) =>
              !(
                message.id === messageToUpdate.id &&
                messageToUpdate.pinnedState === 'UNPINNED'
              )
          );

          if (messageToUpdate.pinnedState === 'UNPINNED') {
            return {
              ...oldPinnedData,
              items: itemsWithoutUnpinnedMessages
            };
          }

          let updateOptimisticItems = itemsWithoutUnpinnedMessages.map(
            (message: EventChatMessage) =>
              message.placeholderId &&
              message.owner === messageToUpdate.owner &&
              message.content === messageToUpdate.content
                ? messageToUpdate
                : message
          );

          let updatedItems = updateOptimisticItems.map(
            (message: EventChatMessage) =>
              message.id === messageToUpdate.id 
                ? messageToUpdate
                : message
          );

          if (
            messageToUpdate.pinnedState === 'PINNED' &&
            !updatedItems.some(
              (message: EventChatMessage) => message.id === messageToUpdate.id
            )
          ) {
            updatedItems.unshift(messageToUpdate);
          }

          return {
            ...oldPinnedData,
            items: updatedItems
          };
        }
      );

      updateMessageState(messageToUpdate);
      return { originalMessage };
    },
    onError: (error, variables, context) => {
      if (context?.originalMessage) {
        updateMessageState(context.originalMessage);
      }
      console.error('error:', error);
      snackbarStore.set.create(
        'error',
        i18n.t({
          id: 'chat.hooks.Update-Message-Error',
          message: 'There was an error attempting to edit your message.'
        })
      );
    }
  });
}

export function useDeleteMessageMutation(
  messageListRef: RefObject<VirtuosoMessageListMethods<EventChatMessage, {}>>,
  roomId: string
) {
  const graphqlClient = useGraphqlClient();
  const queryClient = useQueryClient();
  const { i18n } = useLingui();
  const updateDeleteState = useUpdateDeleteStateWithVirtuoso(messageListRef);
  return useMutation({
    mutationFn: async (messageToDelete: EventChatMessage) => {
      const response = await graphqlClient.graphql({
        query: deleteMessage,
        variables: {
          id: messageToDelete.id,
          roomId
        }
      });
      return response;
    },
    onMutate: async (messageToDelete: EventChatMessage) => {
      updateDeleteState(messageToDelete.id, roomId);
    },
    onError: (error, variables) => {
      console.error('error:', error);
      snackbarStore.set.create(
        'error',
        i18n.t({
          id: 'chat.hooks.Delete-Message-Error',
          message: 'There was an error attempting to delete your message.'
        })
      );
      queryClient.invalidateQueries({ queryKey: ['chatRoomMessages', roomId] });
    }
  });
}

export function useBanUserMutation(roomId: string) {
  const graphqlClient = useGraphqlClient();
  const queryClient = useQueryClient();
  const { i18n } = useLingui();
  return useMutation({
    mutationFn: async (bannedUserIds: string[]) => {
      const response = await graphqlClient.graphql({
        query: banUser,
        variables: {
          roomId,
          bannedUserIds
        }
      });
      return response;
    },
    onMutate: async (bannedUserIds: string[]) => {
      queryClient.setQueryData(['chatRoomDetails'], (oldData: any) => {
        if (!oldData) return;
        return {
          ...oldData,
          bannedUsers: bannedUserIds
        };
      });
    },
    onError: (error, variables) => {
      console.error('error:', error);
      snackbarStore.set.create(
        'error',
        i18n.t({
          id: 'chat.hooks.Ban-User-Error',
          message: 'There was an error attempting to ban the user.'
        })
      );
      queryClient.invalidateQueries({ queryKey: ['chatRoomDetails'] });
    }
  });
}
