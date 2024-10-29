export type EventChatMessage = {
  id: string; 
  owner: string;
  content: string;
  createdAt: string;
  author: Author;
  mediaPosition?: number;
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
