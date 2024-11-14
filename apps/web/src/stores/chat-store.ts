import { EventChatMessage } from '@/app/[lang]/(shell)/learn/components/event-chat/types';
import { VirtuosoMessageListMethods } from '@virtuoso.dev/message-list';
import { createStore } from 'zustand-x';
import { RefObject } from 'react';

type ChatStore = {
  hasPendingNewMessage: boolean;
  isAtBottom: boolean;
  isEditing: string;
  messageToEdit: EventChatMessage | null;
  chatInput: string;
  userIsBanned: boolean;
  pin: boolean;
  messageListRef: RefObject<VirtuosoMessageListMethods<EventChatMessage, {}>> | null
};

/**
 * A local state store for chat.
 */
export const chatStore = createStore('chat')<ChatStore>({
  hasPendingNewMessage: false,
  isAtBottom: false,
  isEditing: '',
  messageToEdit: null,
  chatInput: '',
  pin: false,
  messageListRef: null,
  userIsBanned: false,
}).extendActions((set, get) => ({
  resetState: () => {
    set.hasPendingNewMessage(false);
    set.isAtBottom(true);
    set.isEditing('');
    set.userIsBanned(false);
    set.chatInput('');
    set.messageToEdit(null);
    set.pin(false);
    set.messageListRef(null);
  }
}));
