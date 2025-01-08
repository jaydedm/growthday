import path from 'path';
import fs from 'fs';
import { RevenueCatEvent } from '../types/types-revenue-cat';

export const RC_EVENT: RevenueCatEvent = jsonFromFile('revenue-cat-event.json');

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
