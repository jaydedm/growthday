import { MessagePinnedState } from '@/__generated__/API';
import { useGraphqlClient } from '@/libs/amplify/client';
import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient
} from '@tanstack/react-query';
import { GraphQLResult } from 'aws-amplify/api';
import { produce } from 'immer';
import { useEffect } from 'react';
import {
  listMessageByRoomIdAndMediaPositionQuery,
  onCreateMessageSubscription
} from './graphql';
import { EventChatMessage, OnCreateMessageSubscriptionResponse } from './types';

export const useChatRoomDetails = (slugId: string) => {
  const graphqlClient = useGraphqlClient();
  return useQuery({
    queryKey: ['chatRoomDetails'],
    queryFn: async () => {
      const { data } =
        await graphqlClient.models.ChatRoom.listChatRoomsByEntity({
          entityId: slugId
        });
      return data;
    },
    staleTime: 1000 * 60 * 5,
    enabled: !!slugId
  });
};

export const useGetInitialChatRoomMessages = (roomId: string) => {
  const graphqlClient = useGraphqlClient();

  return useInfiniteQuery({
    queryKey: ['chatRoomMessages', roomId],
    queryFn: async ({ pageParam }: { pageParam?: string | null }) => {
      try {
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
      } catch (e: any) {
        console.error(e);
        throw new Error(`Failed to fetch messages: ${e.message}`);
      }
    },
    getNextPageParam: (lastPage) => lastPage?.nextToken ?? null,
    staleTime: 1000 * 60 * 5,
    enabled: !!roomId,
    initialPageParam: null
  });
};

export const useMessageSubscription = (
  roomId: string,
  onNewMessage: (newMessage: EventChatMessage) => void
) => {
  const graphqlClient = useGraphqlClient();
  const queryClient = useQueryClient();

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
        console.log('New message received:', newMessage);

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
        console.error('Error with message subscription:', error);
      }
    });

    return () => {
      sub.unsubscribe();
    };
  }, [roomId, graphqlClient, queryClient, onNewMessage]);
};

interface ChatMessage {
  roomId: string;
  type: string;
  mediaPosition?: number;
  content?: string;
  createdAt?: string;
  metadata?: string;
  pinnedState?: MessagePinnedState;
  owner: string | undefined;
  author: {
    displayName: string;
    profileImage: {
      url: string;
    };
  };
}

export function useAddChatMessageMutation(
  graphQl: any,
  roomId: string,
  setValue: (value: string) => void,
  messageListRef: any
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (chatMessage: ChatMessage) => {
      const response = await graphQl.mutations.addMessage(chatMessage);
      return response;
    },
    onSettled: ({ data: incomingProcessedNewMessage }) => {
      setValue('');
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
        console.log('about to return');

        return produce(old, (draft: any) => {
          draft.pages[0].items.push(chatMessage);
        });
      });

      const previousMessages = queryClient.getQueryData([
        'chatRoomMessages',
        roomId
      ]);

      return { previousMessages };
    }
  });
}
