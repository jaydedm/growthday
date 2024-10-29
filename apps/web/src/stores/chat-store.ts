import { createStore } from 'zustand-x';

type ChatStore = {
  hasPendingNewMessage: boolean;
  isAtBottom: boolean;
};

/**
 * A local state store for chat.
 */
export const chatStore = createStore('chat')<ChatStore>({
  hasPendingNewMessage: false,
  isAtBottom: false,
}).extendActions((set, get) => ({
  resetState: () => {
    set.hasPendingNewMessage(false);
    set.isAtBottom(true);
  }
}));
