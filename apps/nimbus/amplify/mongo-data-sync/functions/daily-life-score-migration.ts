import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { GraphQLResult } from 'aws-amplify/api';
import { Context, Handler } from 'aws-lambda';
import type { Schema } from '../../data/resource';
import { appsyncClient } from '../../functions/utils/appsync-client';
import { Assessment, transformDailyHabit } from '../models/mongo/life-score';
import { closeMongoClient, getDocumentCollection } from '../utils/mongo-util';

type DailyLifescore = Schema['DailyLifescore']['type'];
type CreateDailyLifescoreInput = Schema['DailyLifescore']['createType'];

const LOG_LEVEL = process.env.LOG_LEVEL || 'INFO';
const DATABASE_NAME = process.env.DATABASE_NAME || 'GrowthDay';
const DB_CONNECTION_URI = process.env.DB_CONNECTION_URI!;

const logger = new Logger({
  logLevel: LOG_LEVEL as LogLevel,
  serviceName: 'daily-life-score-migration'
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
      'DailyHabits',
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
      logger.error('Assessment for incorrect user detected', { doc });
      throw new Error('Document belongs to a different user');
    }

    const transformed = transformDailyHabit(doc as Assessment, cognitoUserId);
    if (!transformed.id) {
      logger.warn('Transformed Score has no id', { transformed });
      ++skipCount;
      continue;
    }
    const existingScore = await getLifeScore(cognitoUserId, transformed.id);

    if (existingScore) {
      logger.info('Skipping existing score', {
        existingScore: existingScore
      });
      ++skipCount;
    } else {
      const createResponse = await createLifescore(transformed);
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

/**
 * Fetches daily scores for a specific owner and date from AppSync.
 */
async function listScoresByOwnerAndDate(
  owner: string,
  createdAt: string
): Promise<DailyLifescore[]> {
  try {
    const result = (await appsyncClient.graphql({
      query: listDailyLifescoreByOwnerAndCreatedAtQuery,
      variables: { owner, eq: createdAt }
    })) as GraphQLResult<any>;

    logger.debug('Fetched scores from AppSync', { result });

    return result?.data?.listDailyLifescoreByOwnerAndCreatedAt?.items || [];
  } catch (error) {
    logger.error('Error fetching scores from AppSync:', { error });
    throw new Error('Failed to fetch scores');
  }
}

async function getLifeScore(
  owner: string,
  id: string
): Promise<DailyLifescore | null> {
  try {
    logger.debug('Looking for score id:', { id });
    const result = (await appsyncClient.graphql({
      query: getDailyLifeScoreQuery,
      variables: { id }
    })) as GraphQLResult<any>;

    logger.debug('Fetched score from AppSync', { result });

    return result?.data?.getDailyLifescore;
  } catch (error) {
    logger.error('Error fetching score from AppSync:', { error });
    throw new Error('Failed to fetch scores');
  }
}

/**
 * Creates a new daily lifescore in AppSync.
 */
async function createLifescore(score: CreateDailyLifescoreInput): Promise<any> {
  try {
    logger.info('Creating LifeScore', { score });
    const result = (await appsyncClient.graphql({
      query: createDailyLifescoreQuery,
      variables: { input: score }
    })) as GraphQLResult<any>;

    if (result?.errors?.length) {
      throw new Error(`GraphQL errors: ${JSON.stringify(result.errors)}`);
    }

    return result;
  } catch (error) {
    logger.error('Error creating lifescore in AppSync:', { error });
    throw new Error('Failed to create lifescore');
  }
}

// GraphQL Queries and Mutations
const listDailyLifescoreByOwnerAndCreatedAtQuery = /* GraphQL */ `
  query ListDailyLifescoreByOwnerAndCreatedAt($owner: String!, $eq: String!) {
    listDailyLifescoreByOwnerAndCreatedAt(
      owner: $owner
      createdAt: { eq: $eq }
    ) {
      items {
        id
        owner
        averageScorePercentage
        clarityScore
        courageScore
        energyScore
        movementScore
        nutritionScore
        productivityScore
        moodScore
        necessityScore
        influenceScore
        sleepScore
        createdAt
        updatedAt
      }
    }
  }
`;

const getDailyLifeScoreQuery = /* GraphQL */ `
  query GetDailyLifescore($id: ID!) {
    getDailyLifescore(id: $id) {
      id
      clarityScore
      courageScore
      energyScore
      influenceScore
      moodScore
      movementScore
      necessityScore
      nutritionScore
      owner
      productivityScore
      sleepScore
      averageScorePercentage
      createdAt
      updatedAt
      parentId
    }
  }
`;

const createDailyLifescoreQuery = /* GraphQL */ `
  mutation CreateDailyLifescore($input: CreateDailyLifescoreInput!) {
    createDailyLifescore(input: $input) {
      id
      owner
      createdAt
      updatedAt
    }
  }
`;
