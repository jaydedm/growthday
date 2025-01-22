import { env } from '$amplify/env/post-authentication';
import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { PostAuthenticationTriggerHandler } from 'aws-lambda';
import { invokePostSignupWorker } from '../post-signup-worker/invoke';

const logger = new Logger({
  serviceName: 'PostAuthenticationTrigger',
  logLevel: env.LOG_LEVEL as LogLevel
});

export const handler: PostAuthenticationTriggerHandler = async (event) => {
  logger.info('Handling post-authentication event', {
    userName: event.userName,
    source: event.triggerSource
  });
  logger.debug('Received event', { event });

  const {
    request: { userAttributes },
    userName
  } = event;

  if (userAttributes['email_verified'] !== 'true') {
    await invokePostSignupWorker({
      email: userAttributes.email,
      userName,
      verifyEmailOnly: true
    });
    logger.debug('Post signup async tasks queued');
  }

  return event;
};
