import {
  RudderStackEvent,
  RudderStackEventProps
} from '../../functions/event-tracker/types';
import { faker } from '@faker-js/faker';

const EVENT_CLICK = 'click';
const USER_ID = 'user-id';

export function createRudderStackEvent(
  channel: string,
  properties: RudderStackEventProps,
  type: string
): RudderStackEvent {
  const rudderId = faker.string.uuid();
  const timestampISO = new Date().toISOString();

  return {
    id: rudderId,
    source: 'rudderstack',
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
      event: EVENT_CLICK,
      messageId: faker.string.uuid(),
      properties,
      timestamp: timestampISO,
      type,
      userId: USER_ID
    }
  };
}
