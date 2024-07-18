import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { getParameter } from '@aws-lambda-powertools/parameters/ssm';
import { UserMigrationTriggerHandler } from 'aws-lambda';
import { env } from '$amplify/env/post-authentication';
import { Logger } from '@aws-lambda-powertools/logger';
import axios from 'axios';
import { getEnvVarBySuffix } from '../../../utils/get-env-var-by-suffix';
import {
  authenticateKeycloakUser,
  checkKeycloakUserExists
} from '../../utils/keycloak';

const logger = new Logger({
  serviceName: 'UserMigrationTrigger',
  logLevel: env.LOG_LEVEL as LogLevel
});

const parameterStoreKey = '/amplify/nimbus/function/prod/firstpromoter-api-key';

export const handler: UserMigrationTriggerHandler = async (event) => {
  logger.info('Processing new user migration event', {
    username: event.userName,
    source: event.triggerSource
  });
  logger.debug('Event details:', { event });
  const firstPromoterApiKey = await getParameter(parameterStoreKey);

  const { userName } = event;

  let shouldMigrateFirstpromoter = false;

  switch (event.triggerSource) {
    case 'UserMigration_Authentication': {
      logger.info('Handling UserMigration_Authentication for user', {
        userName
      });
      try {
        const { userExists, userId } = await authenticateKeycloakUser(
          userName,
          event.request.password
        );
        shouldMigrateFirstpromoter = userExists;
        logger.debug('authenticateKeycloakUser result:', {
          userExists,
          userId
        });

        if (userId) {
          logger.info('User ID found, setting custom:uuid attribute', {
            userId
          });
          event.response.userAttributes = {
            'custom:uuid': userId
          };
        }

        if (userExists) {
          logger.info(
            'User exists in Keycloak, setting user attributes for confirmed user',
            { userName }
          );
          event.response.userAttributes = {
            email: userName,
            email_verified: 'true'
          };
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
        const { userExists, userId } = await checkKeycloakUserExists(userName);
        shouldMigrateFirstpromoter = userExists;
        logger.debug('checkKeycloakUserExists result:', {
          userExists,
          userId
        });

        if (userId) {
          logger.info('User ID found, setting custom:uuid attribute', {
            userId
          });
          event.response.userAttributes = {
            'custom:uuid': userId
          };
        }

        if (userExists) {
          logger.info('User exists in Keycloak, setting user attributes', {
            userName
          });
          event.response.userAttributes = {
            email: userName,
            email_verified: 'true'
          };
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
    logger.info('Check existing user in firstpromoter');

    try {
      const { data } = await axios.get(
        'https://firstpromoter.com/api/v1/promoters/show',
        {
          params: {
            promoter_email: userName
          },
          headers: {
            'x-api-key': firstPromoterApiKey
          }
        }
      );

      logger.info('User found in firstpromoter ', data);
      event.response.userAttributes['custom:first_promoter_id'] =
        data.id.toString();
    } catch (error) {
      logger.info('User not found in firstpromoter, skipping');
    }
  }

  logger.info('User migration event processed', { userName });
  return event;
};
