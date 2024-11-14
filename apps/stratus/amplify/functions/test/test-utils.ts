import path from 'path';
import fs from 'fs';
import { RevenueCatEvent } from '../revenue-cat-braze-events/types-revenue-cat';

export const RC_EVENT: RevenueCatEvent = jsonFromFile('revenue-cat-event.json');

export function jsonFromFile<T>(fileName: string): T {
  const dataPath = path.join(__dirname, 'data', fileName);
  const json = fs.readFileSync(dataPath, 'utf-8');
  return JSON.parse(json);
}

export function deepCopy(obj: any) {
  return JSON.parse(JSON.stringify(obj));
}
