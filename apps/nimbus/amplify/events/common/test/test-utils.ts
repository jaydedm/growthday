import path from 'path';
import fs from 'fs';
import { RevenueCatEvent } from '../types/types-revenue-cat';
import { SQSEvent } from 'aws-lambda';
import {
  AWS_EVENT_BRIDGE_EVENT,
  RUDDER_SIMPLE_EVENT,
  SQS_EVENT
} from './test-payloads';
import { RudderEvent } from '../types/types-rudder';

export const RC_EVENT: RevenueCatEvent = jsonFromFile('rc-event.json');
export const USER_UUID = 'user-uuid';

export function jsonFromFile<T>(fileName: string): T {
  const dataPath = path.join(__dirname, 'data', fileName);
  const json = fs.readFileSync(dataPath, 'utf-8');
  return JSON.parse(json);
}

export function deepCopy(obj: any) {
  return JSON.parse(JSON.stringify(obj));
}

export function mockLogger() {
  return {
    Logger: jest.fn().mockImplementation(() => ({
      debug: jest.fn(),
      info: jest.fn(),
      warn: jest.fn(),
      error: jest.fn()
    }))
  };
}

export function mockSSMProvider() {
  return {
    SSMProvider: jest.fn(() => {
      return {
        get: jest.fn().mockImplementation((key: string) => {
          switch (key) {
            case '/shared/api-service/host':
              return 'https://api.dev.gday-stack.com';
            case '/shared/api-service/api-key':
              return 'api-service-key';
            case '/shared/revenuecat/host':
              return 'https://api.revenuecat.com';
            case '/shared/revenuecat/v1-api-key':
              return 'v1-api-key';
            case '/shared/revenuecat/v2-api-key-read':
              return 'v2-api-key';
            case '/shared/revenuecat/project-id':
              return 'project-id';
          }
        })
      };
    })
  };
}

export function mockSqsEvent(event: any, userUuid: string = USER_UUID): any {
  const sqsEvent: SQSEvent = SQS_EVENT;
  const eventBridgeEvent = AWS_EVENT_BRIDGE_EVENT;
  const rudderEvent: RudderEvent<any, string, any> = RUDDER_SIMPLE_EVENT;

  rudderEvent.event = event.event;
  rudderEvent.properties = event;
  rudderEvent.userId = userUuid;

  eventBridgeEvent.detail = rudderEvent;
  sqsEvent.Records[0].body = JSON.stringify(eventBridgeEvent);

  return sqsEvent;
}
