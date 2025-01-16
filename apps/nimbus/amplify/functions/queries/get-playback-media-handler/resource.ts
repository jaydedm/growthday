import { defineFunction } from '@aws-amplify/backend';

export const getPlaybackMediaHandler = defineFunction({
  name: 'get-playback-media',
  entry: './handler.ts',
  memoryMB: 1024
});
