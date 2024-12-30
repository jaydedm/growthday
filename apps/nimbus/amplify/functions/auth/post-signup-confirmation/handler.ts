import { env } from '$amplify/env/post-signup-confirmation';
import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import type { PostConfirmationTriggerHandler } from 'aws-lambda';
import { invokePostSignupWorker } from '../post-signup-worker/invoke';

// Initialize the logger with a specific log level and service name
const logger = new Logger({
  logLevel: env.LOG_LEVEL as LogLevel,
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
    request: {
      userAttributes: {
        sub,
        email,
        given_name,
        family_name,
        name,
        'custom:uuid': customUuidInput
      }
    }
  } = event;

  await invokePostSignupWorker({
    uuid: customUuidInput,
    email,
    userName: sub,
    userAttributes: { given_name, family_name, name }
  });

  logger.debug('Post signup async tasks queued');

  return event;
};
