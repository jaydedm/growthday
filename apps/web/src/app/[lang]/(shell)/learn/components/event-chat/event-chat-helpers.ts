import { useParams } from 'next/navigation';
import { useChatRoomDetails } from './event-chat-hooks/event-chat-async-hooks';
import { hasUserRole } from '@/utils/acl';
import { User, UserRole } from '@/types';
import { RefObject, useEffect, useState } from 'react';
import { VirtuosoMessageListMethods } from '@virtuoso.dev/message-list';
import { EventChatMessage } from './types';

export function useGetRoomId() {
  const [roomId, setRoomId] = useState('');
  const params = useParams<{ slug: string }>();
  const slugId = params.slug;
  const { data: chatRoomDetails } = useChatRoomDetails(slugId);
  useEffect(() => {
    if (chatRoomDetails) {
      const newRoomId = chatRoomDetails?.[0]?.id ?? '';
      setRoomId(newRoomId);
    }
  }, [chatRoomDetails]);

  return roomId;
}

export function useGetChatRoomBannedUsers() {
  const [bannedUsers, setBannedUsers] = useState<string[]>([]);
  const params = useParams<{ slug: string }>();
  const slugId = params.slug;
  const { data: chatRoomDetails } = useChatRoomDetails(slugId);

  useEffect(() => {
    if (chatRoomDetails) {
      const bannedUserArray = chatRoomDetails?.[0]?.bannedUsers;
      if (bannedUserArray?.length) {
        setBannedUsers(bannedUserArray as string[]);
      }
    }
  }, [chatRoomDetails]);

  return bannedUsers;
}

export function isUserAdminOrContentModerator(user?: User | null) {
  const isAdmin = hasUserRole(user, UserRole.Admin);
  const isContentModerator = hasUserRole(user, UserRole.Content);
  return isAdmin || isContentModerator;
}

export function useGetPinnedChatQueryKey() {
  const roomId = useGetRoomId();
  return ['chatRoomPinnedMessages', roomId];
}

export function truncateVirtuoso(
  messageListRef: RefObject<VirtuosoMessageListMethods<EventChatMessage, {}>>
) {
  if (messageListRef.current?.data.get().length && messageListRef.current?.data.get().length > 199) {
    messageListRef.current?.data.findAndDelete((item, index) => index === 0);
  }
}
