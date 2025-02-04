import { defineFunction } from '@aws-amplify/backend';

export const getCommunityFeedHandler = defineFunction({
  name: 'get-community-feed',
  entry: './get-community-feed.ts',
  runtime: 20,
  memoryMB: 2048,
  environment: {
    LOG_LEVEL: 'INFO',
    POWERTOOLS_PARAMETERS_MAX_AGE: `${24 * 60 * 60}`,
    POWERTOOLS_TRACER_CAPTURE_HTTPS_REQUESTS: 'true',
    POWERTOOLS_TRACE_ENABLED: 'true',
    POWERTOOLS_SERVICE_NAME: 'GetCommunityFeed'
  }
});

export const hasNewFeedItems = defineFunction({
  name: 'has-new-feed-items',
  entry: './has-new-feed-items.ts',
  runtime: 20,
  environment: {
    LOG_LEVEL: 'INFO',
    POWERTOOLS_PARAMETERS_MAX_AGE: `${24 * 60 * 60}`
  }
});
