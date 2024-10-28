import { EntityType, EventType } from '../types';

/**
 * A Rudderstack interaction event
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

export enum RudderStackEventType {
  CLICK = 'click',
  ELEMENT_VISIBLE = 'element visible',
  PAGE = 'page'
}

export type RudderStackEvent = {
  id: string;
  detail: RudderStackEventDetail;
  source: string;
  time: string;
};

export type RudderStackEventDetail = {
  channel: string;
  context: any;
  event: RudderStackEventType | string;
  messageId: string;
  properties: RudderStackEventProps;
  type: string;
  userId: string;
  timestamp: string;
};

export type RudderStackEventContext = {
  sessionId?: number | undefined;
};

export type RudderStackEventProps = {
  element_id?: string | undefined;
  entity_type?: string | undefined;
  interactionSessionId?: string | undefined;
  path?: string | undefined;
  parent_id?: string | undefined;
  title?: string | undefined;
};
