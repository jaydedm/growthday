import { defineFunction } from '@aws-amplify/backend';

const environment = {
  LOG_LEVEL: 'INFO',
  POWERTOOLS_PARAMETERS_MAX_AGE: `${24 * 60 * 60}` // 24 hours in seconds
};

export const startMeetupHandler = defineFunction({
  name: 'start-meetup',
  entry: './start-meetup.ts',
  memoryMB: 1024,
  environment
});

export const joinMeetupHandler = defineFunction({
  name: 'join-meetup',
  entry: './join-meetup.ts',
  memoryMB: 1024,
  environment
});

export const onMeetupEndHandler = defineFunction({
  name: 'on-meetup-end',
  entry: './daily-webhooks/on-meetup-end.ts',
  memoryMB: 1024,
  environment
});
