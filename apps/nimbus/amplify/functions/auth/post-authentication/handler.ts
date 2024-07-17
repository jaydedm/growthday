import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { PostAuthenticationTriggerHandler } from 'aws-lambda';
import { updateUserAttributes } from '../../utils/cognito';
import { env } from '$amplify/env/post-authentication';
import { Logger } from '@aws-lambda-powertools/logger';

const logger = new Logger({
  serviceName: 'PostAuthenticationTrigger',
  logLevel: env.LOG_LEVEL as LogLevel
});

export const handler: PostAuthenticationTriggerHandler = async (event) => {
  logger.info('Processing new authentication event', {
    username: event.userName,
    source: event.triggerSource
  });
  logger.debug('event:', { event });

  const { userPoolId, userName } = event;
  const { email_verified } = event.request.userAttributes;

  // Check if the email is already verified
  if (email_verified !== 'true') {
    try {
      // Update the user attribute to verify the email
      await updateUserAttributes(
        { userPoolId, username: userName },
        { email_verified: 'true' }
      );
      logger.info('User email verified', { username: userName });
    } catch (error) {
      logger.error('Failed to verify user email', {
        username: userName,
        error
      });
      // TODO: Handle the errors
    }
  } else {
    logger.debug('Skipping event email already verified', {
      username: userName
    });
  }

  return event;
};
