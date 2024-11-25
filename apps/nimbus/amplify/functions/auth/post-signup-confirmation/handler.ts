import { env } from '$amplify/env/post-signup-confirmation';
import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import type { PostConfirmationTriggerHandler } from 'aws-lambda';
import { appsyncClient } from '../../utils/appsync-client';
import { updateUserAttributes } from '../../utils/cognito';
import {
  upsertUserProfile,
  formatUserName,
  setBrazeUserAttributes,
  setupFirstpromoterAccount
} from '../utils';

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
    userPoolId,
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

  const username = sub;
  const customUuid = customUuidInput || username;

  const formattedName = formatUserName(
    { given_name, family_name, name },
    logger
  );

  const firstpromoterId = await setupFirstpromoterAccount(
    {
      email,
      firstName: formattedName.given_name,
      lastName: formattedName.family_name,
      customUuid
    },
    logger
  );

  await Promise.all([
    updateUserAttributes(
      { userPoolId, username },
      {
        'custom:uuid': customUuid,
        'custom:first_promoter_id': firstpromoterId
      }
    ),
    setBrazeUserAttributes(
      {
        customUuid,
        firstName: formattedName.given_name,
        lastName: formattedName.family_name,
        email
      },
      logger
    ),
    upsertUserProfile(
      username,
      { displayName: formattedName.name },
      appsyncClient,
      logger
    )
  ]);
  return event;
};
