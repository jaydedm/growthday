import { env } from '$amplify/env/pre-authentication';
import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { PreAuthenticationTriggerHandler } from 'aws-lambda';
import { setUserPassword, updateUserAttributes } from '../../utils/cognito';
import { authenticateKeycloakUser } from '../../utils/keycloak';

const logger = new Logger({
  serviceName: 'PreAuthenticationTrigger',
  logLevel: env.LOG_LEVEL as LogLevel
});

export const handler: PreAuthenticationTriggerHandler = async (event) => {
  logger.info('Handling pre-authentication event', {
    userName: event.userName,
    source: event.triggerSource
  });
  logger.debug('Received event', { event });

  const {
    request: { userAttributes, userNotFound, validationData },
    userPoolId,
    userName
  } = event;

  // Check if this is a migrated user
  logger.info('Checking migrated user status', {
    userName,
    isMigratedUser: userAttributes['custom:migrated_user'] === 'true',
    userNotFound
  });

  if (!userNotFound && userAttributes['custom:migrated_user'] === 'true') {
    const email = userAttributes['email'];
    const password = validationData?.['password'];

    logger.info('Processing migrated user', {
      userName,
      email,
      hasPassword: !!password
    });

    if (!password) {
      logger.error('Password missing for migrated user', { userName });
      throw new Error('PASSWORD_MIGRATION_REQUIRED');
    }

    logger.info('Authenticating with Keycloak', { userName });
    const { userExists, userId } = await authenticateKeycloakUser(
      email,
      password
    );

    logger.info('Keycloak authentication result', {
      userName,
      userExists,
      hasUserId: !!userId
    });

    if (userExists && userId) {
      logger.info('Starting Cognito user setup', { userName });

      await Promise.all([
        setUserPassword({
          userPoolId,
          username: userName,
          password
        }).then(() => logger.info('Password set successfully', { userName })),
        updateUserAttributes(
          {
            userPoolId: event.userPoolId,
            username: userName
          },
          {
            'custom:migrated_user': 'false'
          }
        ).then(() => logger.info('Migration attribute updated', { userName }))
      ]);

      logger.info('Migration completed successfully', { userName });
      return event;
    } else {
      logger.error('Invalid Keycloak credentials', { userName });
      throw new Error('INVALID_CREDENTIALS');
    }
  }

  logger.info('Pre-authentication completed', { userName });
  return event;
};
