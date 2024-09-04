import { Logger } from '@aws-lambda-powertools/logger';
import type { PostConfirmationTriggerHandler } from 'aws-lambda';
import { appsyncClient } from '../../utils/appsync-client';
import {
  createUserProfile,
  setBrazeUserAttributes,
  setCustomUUID
} from '../utils';

// Initialize the logger with a specific log level and service name
const logger = new Logger({
  logLevel: 'INFO',
  serviceName: 'post-confirmation-trigger-handler'
});

/**
 * Lambda to set up user profile after sign up
 * @param event - Triggerred post sign up confirmation event. Contains user attributes
 */
export const handler: PostConfirmationTriggerHandler = async (event) => {
  logger.info('Handling post-confirmation event', {
    userName: event.userName,
    source: event.triggerSource
  });
  logger.debug('Received event', { event });

  const {
    userPoolId,
    request: {
      userAttributes: { sub, email }
    }
  } = event;

  await Promise.all([
    setCustomUUID(userPoolId, sub, logger),
    setBrazeUserAttributes(sub, { email }, logger),
    createUserProfile(sub, '', appsyncClient, logger)
  ]);
  return event;
};
