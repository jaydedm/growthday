import type { PostConfirmationTriggerHandler } from 'aws-lambda';
import { createUserProfile } from './graphql';
import { appsyncClient } from './appsync-client';
import { GraphQLResult } from '@aws-amplify/api-graphql';
import { Logger } from '@aws-lambda-powertools/logger';
import { v4 } from 'uuid';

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
  logger.info(`Processing event: ${JSON.stringify(event)}`);
  logger.info(`Creating user profile : ${JSON.stringify(event)}`);
  try {
    // Create user profile
    const response = (await appsyncClient.graphql({
      query: createUserProfile,
      variables: {
        input: {
          owner: event.request.userAttributes.sub,
          publicProfileId: v4()
        }
      }
    })) as GraphQLResult;

    logger.info(`Graphql mutation response : ${JSON.stringify(response)}`);
    if (response.errors?.length) {
      throw response.errors;
    }
  } catch (e) {
    logger.error(`Error ${JSON.stringify(e)}`);
    throw e;
  }

  return event;
};
