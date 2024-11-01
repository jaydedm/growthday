import { VirtuosoMessageListProps } from "@virtuoso.dev/message-list";

export type EventChatMessage = {
  id?: string; 
  owner: string | undefined;
  content: string;
  createdAt: string;
  author: Author;
  mediaPosition?: number;
  key?: string
};

export type Author = {
  displayName: string;
  profileImage: {
    url?: string;
    height?: number;
    width?: number;
    cdnId?: string
  };
};

export const onCreateMessageSubSelectionSet = ['content'] as const;


export interface OnCreateMessageSubscriptionResponse {
  onCreateMessage: EventChatMessage;
}

export type VirtuosoProps = VirtuosoMessageListProps<EventChatMessage, any>;