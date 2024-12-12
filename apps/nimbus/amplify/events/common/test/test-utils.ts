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

export function mockSSMProvider() {
  return {
    SSMProvider: jest.fn(() => {
      return {
        get: jest.fn().mockImplementation((key: string) => {
          switch (key) {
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
