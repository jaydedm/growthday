/**
 * RudderStack wrapper for AWS Event Bridge destination.
 */
export interface RudderAwsEventBridgeEvent<CONTEXT, EVENT_TYPE, PROPS> {
  'detail-type': string;
  detail: RudderEvent<CONTEXT, EVENT_TYPE, PROPS>;
  eventBusName: string;
  source: string;
  time: string;
}

/**
 * RudderStack event structure.
 */
export interface RudderEvent<CONTEXT, EVENT_TYPE, PROPS> {
  context?: CONTEXT;
  event: EVENT_TYPE;
  messageId: string;
  originalTimestamp: string;
  properties: PROPS;
  receivedAt: string;
  sentAt: string;
  timestamp: string;
  type: string;
  userId: string;
}
