export type EventChatMessage = {
  content: string;
  createdAt: string;
  author: Author;
  mediaPosition: number;
};

export type Author = {
  displayName: string;
  profileImage: {
    s3Key: string;
  };
};

export const onCreateMessageSubSelectionSet = [
  'content'
] as const;

export interface Message {
  id: string;
  content: string;
  author: {
    displayName: string;
  };
}

export interface OnCreateMessageSubscriptionResponse {
  onCreateMessage: Message;
}