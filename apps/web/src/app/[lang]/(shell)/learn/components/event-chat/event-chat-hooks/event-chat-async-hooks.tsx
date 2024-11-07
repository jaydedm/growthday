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
  deleteMessage,
  listMessageByRoomIdAndMediaPositionQuery,
  updateMessage
} from '../event-chat-graphql';
import { EventChatMessage } from '../types';
import { snackbarStore } from '@/stores/snackbar-store';
import { useLingui } from '@lingui/react';

export const useChatRoomDetails = (slugId: string) => {
  const graphqlClient = useGraphqlClient();
  const { i18n } = useLingui();
  return useQuery({
    queryKey: ['chatRoomDetails'],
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
            id: 'List-ChatRooms-Error',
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
            id: 'Get-Initial-ChatRoom-Messages-Error',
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

export function useAddChatMessageMutation(
  graphQl: any,
  roomId: string,
  messageListRef: RefObject<VirtuosoMessageListMethods<EventChatMessage, {}>>
) {
  const queryClient = useQueryClient();
  const { i18n } = useLingui();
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
          id: 'Create-Message-Error',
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
  return useMutation({
    mutationFn: async (messageToUpdate: EventChatMessage) => {
      const { id, content } = messageToUpdate;
      const response = await graphqlClient.graphql({
        query: updateMessage,
        variables: {
          id,
          content,
          roomId
        }
      });
      return response;
    },
    onMutate: async (messageToUpdate: EventChatMessage) => {
      if (messageListRef.current?.data) {
        messageListRef.current.data.map((currentItem: EventChatMessage) =>
          currentItem.id === messageToUpdate.id ? messageToUpdate : currentItem
        );
      }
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
          id: 'Update-Message-Error',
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
    mutationFn: async (messageToDeleteId: string) => {
      const response = await graphqlClient.graphql({
        query: deleteMessage,
        variables: {
          id: messageToDeleteId,
          roomId
        }
      });
      return response;
    },
    onMutate: async (messageToDeleteId: string) => {
      if (messageListRef.current?.data) {
        messageListRef.current?.data.findAndDelete(
          (item: EventChatMessage) => item.id === messageToDeleteId
        );
      }
    },
    onSettled: (response: any) => {
      const deletedMessage: EventChatMessage = response?.data?.deleteMessage;
      queryClient.setQueryData(['chatRoomMessages', roomId], (old: any) => {
        if (!old) return old;
        return {
          ...old,
          pages: old.pages.map((page: any) => {
            return {
              ...page,
              items: page.items.filter((message: EventChatMessage) => message.id !== deletedMessage.id)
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
          id: 'Delete-Message-Error',
          message: 'There was an error attempting to delete your message.'
        })
      );
    }
  });
}
