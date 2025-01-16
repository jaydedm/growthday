import { defineFunction } from '@aws-amplify/backend';

export const sendViewHeartbeatHandler = defineFunction({
  name: 'send-view-heartbeat',
  entry: './send-view-heartbeat.ts',
  memoryMB: 1024,
  environment: {
    LOG_LEVEL: 'INFO',
    POWERTOOLS_PARAMETERS_MAX_AGE: `${24 * 60 * 60}`
  }
});
