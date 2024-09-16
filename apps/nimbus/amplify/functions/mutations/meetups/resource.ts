import { defineFunction } from '@aws-amplify/backend';

const environment = {
  LOG_LEVEL: 'INFO',
  POWERTOOLS_PARAMETERS_MAX_AGE: `${24 * 60 * 60}`, // 24 hours in seconds
}

export const startMeetupHandler = defineFunction({
  name: 'start-meetup',
  entry: './start-meetup.ts',
  environment
});

export const joinMeetupHandler = defineFunction({
  name: 'join-meetup',
  entry: './join-meetup.ts',
  environment
});

export const endMeetupHandler = defineFunction({
  name: 'end-meetup',
  entry: './end-meetup.ts',
  environment
});


export const createMeetupHandler = defineFunction({
  name: 'create-meetup',
  entry: './create-meetup.ts',
  environment
});
