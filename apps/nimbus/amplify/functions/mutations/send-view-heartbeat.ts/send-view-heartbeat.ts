import { env } from '$amplify/env/send-view-heartbeat';
import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { GraphQLResult } from 'aws-amplify/api';
import { AppSyncIdentityCognito } from 'aws-lambda/trigger/appsync-resolver';
import { getEnvVarBySuffix } from '../../../utils/get-env-var-by-suffix';
import { appsyncClient } from '../../utils/appsync-client';
import { assertAuthValidation } from '../../utils/validations';
import {
  createActiveViewSession,
  getActiveViewSessionById,
  listActiveViewSessionByUserProfileId,
  updateActiveViewSession
} from './graphql';

const logger = new Logger({
  serviceName: 'SendViewHeartbeat',
  logLevel: env.LOG_LEVEL as LogLevel
});

const endpoint: string | undefined = getEnvVarBySuffix(
  env,
  'DATA_GRAPHQL_ENDPOINT'
);

export const handler = async (event: any) => {
  const { entityId, sessionId } = event.arguments;

  if (!endpoint) {
    logger.error('Unable to find the GraphQL endpoint: ', process.env);
    return null;
  }

  try {
    // Validate the user's authentication.
    assertAuthValidation(event);
    const { sub } = event.identity as AppSyncIdentityCognito;

    let activeViewSession;

    if (sessionId) {
      // Try to get the session directly by session ID.
      const result = (await appsyncClient.graphql({
        query: getActiveViewSessionById,
        variables: { id: sessionId }
      })) as GraphQLResult<{ getActiveViewSession: any }>;

      logger.debug('Appsync Response for getActiveViewSessionById: ', {
        result
      });

      if (result.data?.getActiveViewSession) {
        activeViewSession = result.data.getActiveViewSession;
      }
    }

    // If no session found by session ID, try to find by userProfileId and entityId.
    if (!activeViewSession) {
      const result = (await appsyncClient.graphql({
        query: listActiveViewSessionByUserProfileId,
        variables: { userProfileId: sub, entityId }
      })) as GraphQLResult<{
        listActiveViewSessionByUserProfileId: { items: any[] };
      }>;

      logger.debug(
        'Appsync Response for listActiveViewSessionByUserProfileId: ',
        { result }
      );

      if (
        result.data?.listActiveViewSessionByUserProfileId?.items?.length > 0
      ) {
        activeViewSession =
          result.data.listActiveViewSessionByUserProfileId.items[0];
      }
    }

    // If we find an active session, increment the heartbeat count.
    if (activeViewSession) {
      const updatedHeartbeatCount = activeViewSession.heartbeatCount + 1;
      const updateResult = (await appsyncClient.graphql({
        query: updateActiveViewSession,
        variables: {
          id: activeViewSession.id,
          heartbeatCount: updatedHeartbeatCount
        }
      })) as GraphQLResult<{ updateActiveViewSession: any }>;

      logger.info('Heartbeat count updated successfully.', { updateResult });
      return {
        sessionId: updateResult.data?.updateActiveViewSession?.id,
        heartbeatCount:
          updateResult.data?.updateActiveViewSession?.heartbeatCount,
        updatedAt: updateResult.data?.updateActiveViewSession?.updatedAt
      };
    }

    // If no active session found, create a new one.
    const createResult = (await appsyncClient.graphql({
      query: createActiveViewSession,
      variables: { entityId, userProfileId: sub }
    })) as GraphQLResult<{ createActiveViewSession: any }>;

    logger.info('New ActiveViewSession created successfully.', {
      createResult
    });
    return {
      sessionId: createResult.data?.createActiveViewSession?.id,
      heartbeatCount: 1,
      updatedAt: createResult.data?.createActiveViewSession?.updatedAt
    };
  } catch (error: unknown) {
    logger.error('An unknown error occurred', { error });
    return null;
  }
};
