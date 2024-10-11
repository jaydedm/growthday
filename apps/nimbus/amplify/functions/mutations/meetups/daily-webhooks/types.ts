export type DailyWebhookEventPayload<Name extends string, T> = {
  version: string;
  type: Name;
  id: string;
  payload: T;
  event_ts: number;
};

export type DailyRudderStackEvent<T> = {
  detail: {
    anonymousId: string;
    context: Record<string, any>;
    event: string;
    messageId: string;
    originalTimestamp: string;
    properties: T;
    receivedAt: string;
    request_ip: string;
    rudderId: string;
    sentAt: string;
    timestamp: string;
    type: string;
  };
};

export type DailyRudderStackMeetingEndedEvent = DailyRudderStackEvent<
  DailyWebhookEventPayload<
    'meeting.ended',
    {
      start_ts: number;
      end_ts: number;
      meeting_id: string;
      room: string;
    }
  >
>;
