import { env } from '$amplify/env/user-migration';
import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { SNSClient } from '@aws-sdk/client-sns';
import { UserMigrationTriggerHandler } from 'aws-lambda';
import {
  authenticateKeycloakUser,
  checkKeycloakUserExists
} from '../../utils/keycloak';
import { setupFirstpromoterAccount } from '../utils';

const logger = new Logger({
  serviceName: 'UserMigrationTrigger',
  logLevel: env.LOG_LEVEL as LogLevel
});

const sns = new SNSClient();

export const handler: UserMigrationTriggerHandler = async (event) => {
  logger.info('Processing new user migration event', {
    username: event.userName,
    source: event.triggerSource
  });
  logger.debug('Event details:', { event });

  const { userName } = event;

  let shouldMigrateFirstpromoter = false;
  let shouldMigrateUser = false;
  let fullName = '';

  event.response.userAttributes = event.response.userAttributes || {};

  switch (event.triggerSource) {
    case 'UserMigration_Authentication': {
      logger.info('Handling UserMigration_Authentication for user', {
        userName
      });
      try {
        const { userExists, name, userId } = await authenticateKeycloakUser(
          userName,
          event.request.password
        );
        fullName = name ?? '';
        shouldMigrateFirstpromoter = userExists;
        shouldMigrateUser = userExists;
        logger.debug('authenticateKeycloakUser result:', {
          userExists,
          userId
        });

        if (userId) {
          logger.info('User ID found, setting custom:uuid attribute', {
            userId
          });
          event.response.userAttributes['custom:uuid'] = userId;
        }

        if (userExists) {
          logger.info(
            'User exists in Keycloak, setting user attributes for confirmed user',
            { userName }
          );

          event.response.userAttributes['email'] = userName;
          event.response.userAttributes['email_verified'] = 'true';
          event.response.finalUserStatus = 'CONFIRMED';
          event.response.messageAction = 'SUPPRESS';
        }
      } catch (error: any) {
        logger.error('Error in authenticateKeycloakUser', {
          errorMessage: error.message,
          errorStack: error.stack,
          userName
        });
        throw error;
      }
      break;
    }
    case 'UserMigration_ForgotPassword': {
      logger.info('Handling UserMigration_ForgotPassword for user', {
        userName
      });
      try {
        const { userExists, name, userId } =
          await checkKeycloakUserExists(userName);
        fullName = name ?? '';
        shouldMigrateFirstpromoter = userExists;
        shouldMigrateUser = userExists;
        logger.debug('checkKeycloakUserExists result:', {
          userExists,
          userId
        });

        if (userId) {
          logger.info('User ID found, setting custom:uuid attribute', {
            userId
          });
          event.response.userAttributes['custom:uuid'] = userId;
        }

        if (userExists) {
          logger.info('User exists in Keycloak, setting user attributes', {
            userName
          });
          event.response.userAttributes['email'] = userName;
          event.response.userAttributes['email_verified'] = 'true';
          event.response.messageAction = 'SUPPRESS';
        }
      } catch (error: any) {
        logger.error('Error in checkKeycloakUserExists', {
          errorMessage: error.message,
          errorStack: error.stack,
          userName
        });
        throw error;
      }
      break;
    }
  }

  if (shouldMigrateFirstpromoter) {
    const [firstName, ...parts] = fullName.split(' ');
    const lastName = parts.join(' ');
    const firstpromoterId = await setupFirstpromoterAccount(
      {
        firstName,
        lastName,
        email: userName,
        customUuid: event.response.userAttributes['custom:uuid']
      },
      logger
    );

    event.response.userAttributes['custom:first_promoter_id'] = firstpromoterId;
  }

  // // Trigger SNS event for migrating data from 2.0
  // if (shouldMigrateFirstpromoter) {
  //   try {
  //     const message = {
  //       email: userName,
  //       uuid: event.response.userAttributes['custom:uuid']
  //     };

  //     const params = {
  //       Message: JSON.stringify(message),
  //       TopicArn: process.env.MONGO_SYNC_TOPIC_URL
  //     };

  //     const command = new PublishCommand(params);
  //     await sns.send(command);
  //   } catch (error: any) {
  //     logger.error('Error triggering Mongo SNS event', {
  //       errorMessage: error.message,
  //       errorStack: error.stack,
  //       userName
  //     });
  //   }
  // }

  logger.info('User migration event processed', { userName });
  return event;
};
