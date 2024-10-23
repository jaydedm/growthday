import { defineFunction } from '@aws-amplify/backend';

export const sendViewHeartbeatHandler = defineFunction({
  name: 'send-view-heartbeat',
  entry: './send-view-heartbeat.ts',
  environment: {
    LOG_LEVEL: 'DEBUG',
    POWERTOOLS_PARAMETERS_MAX_AGE: `${24 * 60 * 60}`
  }
});
