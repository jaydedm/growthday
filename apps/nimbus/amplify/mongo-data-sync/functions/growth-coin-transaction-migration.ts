import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { GraphQLResult } from 'aws-amplify/api';
import { Context, Handler } from 'aws-lambda';
import type { Schema } from '../../data/resource';
import { appsyncClient } from '../../functions/utils/appsync-client';
import {
  GrowthCoinTransaction,
  transformGrowthCoinTransaction
} from '../models/mongo/growth-coin-transactions';
import { closeMongoClient, getDocumentCollection } from '../utils/mongo-util';

type GrowthCoinTransactionModel = Schema['GrowthCoinTransaction']['type'];
type CreateGrowthCoinTransactionInput =
  Schema['GrowthCoinTransaction']['createType'];

const LOG_LEVEL = process.env.LOG_LEVEL || 'INFO';
const DATABASE_NAME = process.env.DATABASE_NAME || 'GrowthDay';
const DB_CONNECTION_URI = process.env.DB_CONNECTION_URI!;

const logger = new Logger({
  logLevel: LOG_LEVEL as LogLevel,
  serviceName: 'growth-coin-migration'
});

/**
 * Migrates an existing user's daily scores from MongoDB to AppSync.
 */
export const handler: Handler<unknown, unknown> = async (
  event,
  context: Context
) => {
  logger.debug('Received event', { event, context });

  const { cognitoUserId, uuid } = event as {
    cognitoUserId: string;
    uuid: string;
  };
  logger.info('Processing migration for user', { uuid, cognitoUserId });

  if (!uuid || !cognitoUserId) {
    // Skip empty user
    logger.warn('User missing skipping invocatation');
    return {};
  }

  let client;

  try {
    // Initialize MongoDB connection
    const { collection, client: mongoClient } = await getDocumentCollection(
      DB_CONNECTION_URI,
      DATABASE_NAME,
      'GrowthCoinTransaction',
      logger
    );
    client = mongoClient;

    return await processDocuments(collection, cognitoUserId, uuid);
  } catch (error) {
    logger.error('Error during migration:', { error });
    throw error;
  } finally {
    if (client) {
      closeMongoClient(client);
      logger.info('MongoDB client connection closed');
    }
  }
};

/**
 * Processes documents in MongoDB and migrates them to AppSync.
 */
async function processDocuments(
  collection: any,
  cognitoUserId: string,
  uuid: string
) {
  let itemCount = 0;
  let skipCount = 0;
  let createCount = 0;
  const cursor = collection.find({ uuid });

  for await (const doc of cursor) {
    ++itemCount;

    if (doc.uuid !== uuid) {
      logger.error('GrowthCoinTransaction for incorrect user detected', {
        doc
      });
      throw new Error('Document belongs to a different user');
    }

    const transformed = transformGrowthCoinTransaction(
      doc as GrowthCoinTransaction,
      cognitoUserId
    );
    if (!transformed) {
      // Unmapped transaction
      logger.warn('Transformed event missing');
      ++skipCount;
      continue;
    }
    if (!transformed.id) {
      logger.warn('Transformed has no id', { transformed });
      continue;
    }

    const existingItem = await getGrowthCoinTransaction(
      cognitoUserId,
      transformed.id
    );

    if (existingItem) {
      logger.info('Skipping existing item', {
        existingItem
      });
      ++skipCount;
    } else {
      const createResponse = await createGrowthCoinTransaction(transformed);
      logger.info('Successfully created daily lifescore', { createResponse });
      ++createCount;
    }
  }

  logger.info('Processed document count', { itemCount });

  return {
    uuid,
    total: itemCount,
    skipped: skipCount,
    created: createCount
  };
}

async function getGrowthCoinTransaction(
  owner: string,
  id: string
): Promise<GrowthCoinTransactionModel | null> {
  try {
    logger.debug('Looking for id:', { id });
    const result = (await appsyncClient.graphql({
      query: getGrowthCoinTransactionQuery,
      variables: { id }
    })) as GraphQLResult<any>;

    logger.debug('Fetched item from AppSync', { result });

    return result?.data?.getGrowthCoinTransaction;
  } catch (error) {
    logger.error('Error fetching item from AppSync:', { error });
    throw new Error('Failed to fetch item');
  }
}

/**
 * Creates a new daily lifescore in AppSync.
 */
async function createGrowthCoinTransaction(
  transaction: CreateGrowthCoinTransactionInput
): Promise<any> {
  try {
    logger.info('Creating Coin Transaction', { transaction });
    const result = (await appsyncClient.graphql({
      query: createGrowthCoinTransactionQuery,
      variables: { input: transaction }
    })) as GraphQLResult<any>;

    if (result?.errors?.length) {
      throw new Error(`GraphQL errors: ${JSON.stringify(result.errors)}`);
    }

    return result;
  } catch (error) {
    logger.error('Error creating transaction in AppSync:', { error });
    throw new Error('Failed to create transaction');
  }
}

const getGrowthCoinTransactionQuery = /* GraphQL */ `
  query GetGrowthCoinTransaction($id: ID!) {
    getGrowthCoinTransaction(id: $id) {
      id
      coinsAdded
      startBalance
      endBalance
      source
      sourceEvent
      owner
      createdAt
      updatedAt
    }
  }
`;

const createGrowthCoinTransactionQuery = /* GraphQL */ `
  mutation CreateGrowthCoinTransaction(
    $input: CreateGrowthCoinTransactionInput!
  ) {
    createGrowthCoinTransaction(input: $input) {
      id
      owner
      createdAt
      updatedAt
    }
  }
`;
