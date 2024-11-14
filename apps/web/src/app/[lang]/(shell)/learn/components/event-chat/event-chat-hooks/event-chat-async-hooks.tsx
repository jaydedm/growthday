import { useGraphqlClient } from '@/libs/amplify/client';
import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient
} from '@tanstack/react-query';
import { VirtuosoMessageListMethods } from '@virtuoso.dev/message-list';
import { GraphQLResult } from 'aws-amplify/api';
import { produce } from 'immer';
import { RefObject } from 'react';
import {
  banUser,
  deleteMessage,
  listMessageByRoomIdAndMediaPositionQuery,
  listMessageByRoomIdAndPinnedState,
  updateMessage
} from '../event-chat-graphql';
import { EventChatMessage } from '../types';
import { snackbarStore } from '@/stores/snackbar-store';
import { useLingui } from '@lingui/react';
import { useGetPinnedChatQueryKey } from '../event-chat-helpers';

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

      return {
        items: messageData.items.reverse(),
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

export function useAddChatMessageMutation(
  graphQl: any,
  roomId: string,
  messageListRef: RefObject<VirtuosoMessageListMethods<EventChatMessage, {}>>
) {
  const queryClient = useQueryClient();
  const { i18n } = useLingui();
  const pinnedChatQueryKey = useGetPinnedChatQueryKey();
  return useMutation({
    mutationFn: async (chatMessage: EventChatMessage) => {
      const response = await graphQl.mutations.addMessage(chatMessage);
      return response;
    },
    onSettled: ({ data: incomingProcessedNewMessage }) => {
      if (messageListRef.current?.data) {
        messageListRef.current.data.map((currentItem: EventChatMessage) =>
          currentItem.owner === incomingProcessedNewMessage.owner &&
          currentItem.content === incomingProcessedNewMessage.content
            ? { ...incomingProcessedNewMessage, author: currentItem.author }
            : currentItem
        );
      }
      if (incomingProcessedNewMessage.pinnedState === 'PINNED') {
        queryClient.invalidateQueries({ queryKey: pinnedChatQueryKey });
      }
    },
    onMutate: async (chatMessage) => {
      await queryClient.cancelQueries({
        queryKey: ['chatRoomMessages', roomId]
      });

      queryClient.setQueryData(['chatRoomMessages', roomId], (old: any) => {
        if (!old) return old;

        return produce(old, (draft: any) => {
          draft.pages[0].items.push(chatMessage);
        });
      });

      const previousMessages = queryClient.getQueryData([
        'chatRoomMessages',
        roomId
      ]);

      return { previousMessages };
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
  messageListRef: RefObject<
    VirtuosoMessageListMethods<EventChatMessage, {}>
  > | null,
  roomId: string
) {
  const graphqlClient = useGraphqlClient();
  const queryClient = useQueryClient();
  const { i18n } = useLingui();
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
      if (messageListRef?.current?.data) {
        messageListRef?.current.data.map((currentItem: EventChatMessage) =>
          currentItem.id === messageToUpdate.id ? messageToUpdate : currentItem
        );
      }
      queryClient.setQueryData(
        ['chatRoomPinnedMessages', roomId],
        (oldPinned: any) => {
          if (!oldPinned) return { items: [] };

          const messageExistsInPinned = oldPinned.items.some(
            (message: EventChatMessage) => message.id === messageToUpdate.id
          );

          if (messageToUpdate.pinnedState === 'PINNED') {
            if (messageExistsInPinned) {
              return {
                ...oldPinned,
                items: oldPinned.items.map((message: EventChatMessage) =>
                  message.id === messageToUpdate.id
                    ? { ...message, ...messageToUpdate }
                    : message
                )
              };
            } else {
              return {
                ...oldPinned,
                items: [...oldPinned.items, messageToUpdate]
              };
            }
          } else if (
            messageToUpdate.pinnedState === 'UNPINNED' &&
            messageExistsInPinned
          ) {
            return {
              ...oldPinned,
              items: oldPinned.items.filter(
                (message: EventChatMessage) => message.id !== messageToUpdate.id
              )
            };
          }

          return oldPinned;
        }
      );
    },
    onSettled: (response: any) => {
      const updatedMessage: EventChatMessage = response?.data?.updateMessage;
      queryClient.setQueryData(['chatRoomMessages', roomId], (old: any) => {
        if (!old) return old;
        return {
          ...old,
          pages: old.pages.map((page: any) => {
            return {
              ...page,
              items: page.items.map((message: EventChatMessage) => {
                if (message.id === updatedMessage.id) {
                  return { ...message, ...updatedMessage };
                }
                return message;
              })
            };
          })
        };
      });
    },
    onError: (error) => {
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
      queryClient.setQueryData(['chatRoomMessages', roomId], (old: any) => {
        if (!old) return old;
        return {
          ...old,
          pages: old.pages.map((page: any) => {
            return {
              ...page,
              items: page.items.filter(
                (message: EventChatMessage) => message.id !== messageToDelete.id
              )
            };
          })
        };
      });

      queryClient.setQueryData(
        ['chatRoomPinnedMessages', roomId],
        (oldPinned: any) => {
          if (!oldPinned) return { items: [] };
          return {
            ...oldPinned,
            items: oldPinned.items.filter(
              (message: EventChatMessage) => message.id !== messageToDelete.id
            )
          };
        }
      );
    },
    onSettled: (messageToDelete: any) => {
      if (messageListRef.current?.data) {
        messageListRef.current?.data.findAndDelete(
          (item: EventChatMessage) => item.id === messageToDelete.id
        );
      }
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
      queryClient.invalidateQueries({ queryKey: ['chatRoomDetails']})
    }
  });
}
