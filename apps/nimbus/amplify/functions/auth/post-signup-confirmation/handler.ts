import { Logger } from '@aws-lambda-powertools/logger';
import type { PostConfirmationTriggerHandler } from 'aws-lambda';
import { appsyncClient } from '../../utils/appsync-client';
import { updateUserAttributes } from '../../utils/cognito';
import {
  createUserProfile,
  setBrazeUserAttributes,
  setupFirstpromoterAccount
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
      userAttributes: { sub, email, given_name, family_name }
    }
  } = event;

  const username = sub;
  const firstName = (given_name || '').trim();
  const lastName = (family_name || '').trim();
  const name = [firstName, lastName].join(' ').trim();

  const firstpromoterId = await setupFirstpromoterAccount(
    {
      email,
      firstName,
      lastName,
      customUuid: username
    },
    logger
  );

  await Promise.all([
    updateUserAttributes(
      { userPoolId, username },
      {
        'custom:uuid': username,
        'custom:first_promoter_id': firstpromoterId
      }
    ),
    setBrazeUserAttributes(
      {
        username,
        firstName,
        lastName,
        email
      },
      logger
    ),
    createUserProfile(username, { displayName: name }, appsyncClient, logger)
  ]);
  return event;
};
