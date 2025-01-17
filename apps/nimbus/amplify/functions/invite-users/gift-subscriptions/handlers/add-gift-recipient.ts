import type { Handler } from 'aws-lambda';
import { appsyncClient } from '../../../utils/appsync-client';
import type { GraphQLResult } from 'aws-amplify/api';
import { Logger } from '@aws-lambda-powertools/logger';
import type { LogLevel } from '@aws-lambda-powertools/logger/types';

// Default log level if not set in environment variables
const LOG_LEVEL = process.env.LOG_LEVEL || 'INFO';

// Initialize logger with service name for better observability
const logger = new Logger({
  logLevel: LOG_LEVEL as LogLevel,
  serviceName: 'create-gift-subscription'
});

const createGiftRecipientMutation = /* GraphQL */ `
  mutation CreateGiftRecipient($input: CreateGiftRecipientInput!) {
    createGiftRecipient(input: $input) {
      id
      firstName
      lastName
      email
      stripePriceId
      subscriptionId
      createdAt
      owner
    }
  }
`;

export type AddGiftRecipientInput = {
  user: {
    email: string;
    firstName?: string;
    lastName?: string;
    stripePriceId?: string;
    subscriptionId?: string;
  };
  userResult?: {
    payload: {
      customUuid: string;
      sub: string;
    };
  };
  checkUserResult: {
    payload: {
      userExists: boolean;
      username?: string;
    };
  };
  buyerUsername: string;
};

export const handler: Handler<AddGiftRecipientInput> = async (
  event,
  context
) => {
  logger.addContext(context);
  const {
    user: { email, firstName, lastName, stripePriceId, subscriptionId },
    buyerUsername: buyerId,
    userResult: createUserResult,
    checkUserResult
  } = event;

  const owner =
    createUserResult?.payload.sub ?? checkUserResult.payload.username;
  logger.debug('Adding team member', { owner });

  if (!owner) {
    throw new Error('Owner not found');
  }

  const input = {
    email,
    firstName: firstName || null,
    lastName: lastName || null,
    stripePriceId,
    subscriptionId,
    owner,
    buyerId,
    createdAt: new Date().toISOString()
  };
  logger.info('Adding entry', JSON.stringify(input));

  const response = (await appsyncClient.graphql({
    query: createGiftRecipientMutation,
    variables: { input }
  })) as GraphQLResult;

  if (response.errors) {
    logger.error('Error', JSON.stringify(response.errors));
    throw response.errors;
  }
};
