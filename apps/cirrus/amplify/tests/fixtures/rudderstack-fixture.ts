import { faker } from '@faker-js/faker';
import {
  RudderAwsEventBridgeEvent,
  RudderEventName,
  RudderEventType
} from '../../functions/types';

const USER_ID = 'user-id';
const DETAIL_TYPE = 'front-end-event';

export function createRudderStackEvent<T>(
  channel: string,
  properties: T,
  eventName: RudderEventName,
  type: RudderEventType
): RudderAwsEventBridgeEvent<T> {
  const timestampISO = new Date().toISOString();

  return {
    source: 'rudderstack',
    'detail-type': DETAIL_TYPE,
    time: '2024-09-03T13:56:11Z',
    detail: {
      channel,
      context: {
        app: {
          build: '5',
          name: 'GrowthDay',
          namespace: 'com.growthday',
          version: '3.0.0'
        },
        library: {
          name: 'com.rudderstack.android.sdk.core',
          version: '1.24.0'
        },
        locale: 'en-US',
        sessionId: '1725371706'
      },
      event: eventName,
      messageId: faker.string.uuid(),
      originalTimestamp: timestampISO,
      properties,
      receivedAt: timestampISO,
      sentAt: timestampISO,
      timestamp: timestampISO,
      type,
      userId: USER_ID
    }
  };
}
