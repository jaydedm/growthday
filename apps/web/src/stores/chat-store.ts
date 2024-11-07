import { createStore } from 'zustand-x';

type ChatStore = {
  hasPendingNewMessage: boolean;
  isAtBottom: boolean;
  isEditing: string
  chatInput: string
};

/**
 * A local state store for chat.
 */
export const chatStore = createStore('chat')<ChatStore>({
  hasPendingNewMessage: false,
  isAtBottom: false,
  isEditing: '',
  chatInput: ''
}).extendActions((set, get) => ({
  resetState: () => {
    set.hasPendingNewMessage(false);
    set.isAtBottom(true);
    set.isEditing('');
    set.chatInput('');
  }
}));
