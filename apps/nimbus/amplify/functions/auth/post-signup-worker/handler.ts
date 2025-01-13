import { env } from '$amplify/env/post-signup-worker';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { SQSEvent, SQSBatchResponse, SQSHandler, SQSRecord } from 'aws-lambda';
import { Logger } from '@aws-lambda-powertools/logger';
import { getEnvVarBySuffix } from '../../../utils/get-env-var-by-suffix';
import { createExternalIdentifierQuery } from '../../utils/external-identifiers';
import { checkKeycloakUserExists } from '../../utils/keycloak';
import {
  upsertUserProfile,
  formatUserName,
  setBrazeUserAttributes,
  setupFirstpromoterAccount
} from '../utils';
import { updateUserAttributes } from '../../utils/cognito';
import { appsyncClient } from '../../utils/appsync-client';

const logger = new Logger({
  serviceName: 'PostSignupWorker',
  logLevel: env.LOG_LEVEL as LogLevel
});

const userPoolId = getEnvVarBySuffix(env, 'AUTH_USERPOOL_ID');

export type PostSignupInput = {
  email: string;
  verifyEmailOnly?: boolean;
  userName: string;
  uuid?: string;
  userAttributes?: Record<string, string>;
};

const parseSQSMessage = (record: SQSRecord): PostSignupInput => {
  try {
    return JSON.parse(record.body);
  } catch (error) {
    logger.error('Failed to parse SQS message', { body: record.body });
    throw new Error('Invalid SQS message format');
  }
};

export const handler: SQSHandler = async (
  event: SQSEvent
): Promise<SQSBatchResponse> => {
  logger.info('Processing SQS batch', { recordCount: event.Records.length });

  const batchItemFailures: SQSBatchResponse['batchItemFailures'] = [];

  await Promise.all(
    event.Records.map(async (record) => {
      const messageId = record.messageId;
      logger.info('Processing SQS record', { messageId });

      try {
        const message = parseSQSMessage(record);
        const { userName, uuid, email, userAttributes, verifyEmailOnly } =
          message;

        if (verifyEmailOnly) {
          await updateUserAttributes(
            { userPoolId, username: userName },
            { email_verified: 'true' }
          );
          logger.info('User email verified', {
            userName,
            email
          });
          return;
        }

        const userAttributesToUpdate: Record<string, string> = {
          email_verified: 'true',
          ...userAttributes
        };
        const keycloakUser = await checkKeycloakUserExists(email);
        const customUuid = uuid || keycloakUser?.userId || userName;

        const formattedName = formatUserName(
          {
            given_name:
              keycloakUser?.firstName || userAttributes?.given_name || '',
            family_name:
              keycloakUser?.lastName || userAttributes?.family_name || '',
            name: keycloakUser?.name || userAttributes?.name || ''
          },
          logger
        );

        if (formattedName.given_name) {
          userAttributesToUpdate['given_name'] = formattedName.given_name;
        }

        if (formattedName.family_name) {
          userAttributesToUpdate['family_name'] = formattedName.family_name;
        }

        if (formattedName.name) {
          userAttributesToUpdate['name'] = formattedName.name;
        }

        const promises: Promise<any>[] = [];

        promises.push(
          createExternalIdentifierQuery(
            {
              type: 'EMAIL',
              owner: userName,
              externalIdentifier: email
            },
            logger
          )
        );

        if (customUuid) {
          userAttributesToUpdate['custom:uuid'] = customUuid;

          promises.push(
            createExternalIdentifierQuery(
              {
                type: 'UUID',
                owner: userName,
                externalIdentifier: customUuid
              },
              logger
            ),
            setupFirstpromoterAccount(
              {
                email,
                firstName: userAttributesToUpdate['given_name'] ?? '',
                lastName: userAttributesToUpdate['family_name'] ?? '',
                customUuid,
                userName
              },
              logger
            ),
            setBrazeUserAttributes(
              {
                customUuid,
                firstName: userAttributesToUpdate['given_name'] ?? '',
                lastName: userAttributesToUpdate['family_name'] ?? '',
                email
              },
              logger
            )
          );
        }

        promises.push(
          upsertUserProfile(
            userName,
            { displayName: userAttributesToUpdate['name'] || '' },
            appsyncClient,
            logger
          )
        );

        if (Object.keys(userAttributesToUpdate).length) {
          promises.push(
            updateUserAttributes(
              { userPoolId, username: userName },
              userAttributesToUpdate
            )
          );
        }

        await Promise.all(promises);

        logger.info('Successfully processed user signup tasks', {
          userName,
          email
        });
      } catch (error) {
        logger.error('Error processing SQS record', {
          messageId,
          error: (error as Error).message
        });

        // Add failed record to the batch item failures
        batchItemFailures.push({ itemIdentifier: messageId });
      }
    })
  );

  return { batchItemFailures };
};
