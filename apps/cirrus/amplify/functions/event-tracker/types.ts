import { EntityType, EventType } from '../types';

/**
 * A generic front-end event for web or mobile.
 */
export type FrontEndEvent = {
  element_id?: string | undefined;
  entity_type?: string | undefined;
  interactionSessionId?: string | undefined;
  name?: string | undefined;
  path?: string | undefined;
  parent_id?: string | undefined;
  title?: string | undefined;
  type?: string;
};

/**
 * A RudderStack interaction event
 */
export type EntityInteractionEvent = {
  channel: string | undefined;
  itemId: string;
  entityType: EntityType | undefined;
  eventType: EventType;
  eventSource: string | undefined;
  messageId: string | undefined;
  planLevel: string | undefined;
  sessionId: string | undefined;
  userId: string;
  timestamp: Date;
};
