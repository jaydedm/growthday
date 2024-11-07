import { useParams } from 'next/navigation';
import { useChatRoomDetails } from './event-chat-hooks/event-chat-async-hooks';

export function useGetRoomId() {
  const params = useParams<{ slug: string }>();
  const slugId = params.slug;
  const { data: chatRoomDetails } = useChatRoomDetails(slugId);
  const roomId = chatRoomDetails?.[0]?.id ?? '';
  return roomId
}