import {
  VirtuosoMessageListMethods,
  VirtuosoMessageListProps
} from '@virtuoso.dev/message-list';
import { RefObject } from 'react';

export type EventChatMessage = {
  id?: string;
  placeholderId?: string;
  owner: string | undefined;
  content: string;
  createdAt: string;
  pinnedState: PinnedState | null;
  updatedAt?: string;
  author: Author;
  mediaPosition: number;
  key?: string;
  isEdited: boolean;
  roomId: string;
  type: string;
};

export type Author = {
  displayName: string;
  badges?: {
    chpc: boolean;
    growthday: boolean;
    ultra: boolean;
  };
  profileImage: {
    url?: string;
    height?: number;
    width?: number;
    cdnId?: string;
  };
};

export interface VirtuosoMessageListContext {
  context: boolean;
  loadingNewer: boolean;
  initiallyLoaded: boolean;
  unseenMessages: number;
  messageListRef: RefObject<VirtuosoMessageListMethods<EventChatMessage, {}>>;
  setUnseenMessages: React.Dispatch<React.SetStateAction<number>>;
}

export const onCreateMessageSubSelectionSet = ['content'] as const;

export interface OnCreateMessageSubscriptionResponse {
  onCreateMessage: EventChatMessage;
}

export interface OnUpdateMessageSubscriptionResponse {
  onUpdateMessage: EventChatMessage;
}

export interface OnDeleteMessageSubscriptionResponse {
  onDeleteMessage: EventChatMessage;
}
export interface OnUpdateChatRoomSubscriptionResponse {
  onUpdateChatRoom: { id: string; bannedUsers: string[] };
}

export type VirtuosoProps = VirtuosoMessageListProps<EventChatMessage, any>;

export enum PinnedState {
  PINNED = 'PINNED',
  UNPINNED = 'UNPINNED'
}
