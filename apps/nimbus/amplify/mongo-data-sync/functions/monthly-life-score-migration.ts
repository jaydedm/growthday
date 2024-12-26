import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { GraphQLResult } from 'aws-amplify/api';
import { Context, Handler } from 'aws-lambda';
import type { Schema } from '../../data/resource';
import { appsyncClient } from '../../functions/utils/appsync-client';
import { Assessment, transformMonthlyHabit } from '../models/mongo/life-score';
import { closeMongoClient, getDocumentCollection } from '../utils/mongo-util';

type MonthlyLifescore = Schema['MonthlyLifescore']['type'];
type CreateMonthlyLifescoreInput = Schema['MonthlyLifescore']['createType'];

const LOG_LEVEL = process.env.LOG_LEVEL || 'INFO';
const DATABASE_NAME = process.env.DATABASE_NAME || 'GrowthDay';
const DB_CONNECTION_URI = process.env.DB_CONNECTION_URI!;

const logger = new Logger({
  logLevel: LOG_LEVEL as LogLevel,
  serviceName: 'monthly-life-score-migration'
});

/**
 * Migrates an existing user's monthly scores from MongoDB to AppSync.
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
      'MonthlyHabits',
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

    const transformed = transformMonthlyHabit(doc as Assessment, cognitoUserId);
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
      logger.info('Successfully created monthly lifescore', { createResponse });
      ++createCount;
    }
  }

  logger.info('Processed document count', {
    itemCount,
    skipCount,
    createCount
  });

  return {
    uuid,
    total: itemCount,
    skipped: skipCount,
    created: createCount
  };
}

async function getLifeScore(
  owner: string,
  id: string
): Promise<MonthlyLifescore | null> {
  try {
    logger.debug('Looking for score id:', { id });
    const result = (await appsyncClient.graphql({
      query: getMonthlyLifeScoreQuery,
      variables: { id }
    })) as GraphQLResult<any>;

    logger.debug('Fetched score from AppSync', { result });

    return result?.data?.getMonthlyLifescore;
  } catch (error) {
    logger.error('Error fetching score from AppSync:', { error });
    throw new Error('Failed to fetch scores');
  }
}

/**
 * Fetches monthly scores for a specific owner and month from AppSync.
 */
async function listScoresByOwnerAndMonth(
  owner: string,
  createdAt: string
): Promise<MonthlyLifescore[]> {
  try {
    const result = (await appsyncClient.graphql({
      query: listMonthlyLifescoreByOwnerAndCreatedAt,
      variables: { owner, eq: createdAt }
    })) as GraphQLResult<any>;

    logger.debug('Fetched scores from AppSync', { result });

    return result?.data?.listMonthlyLifescoreByOwnerAndCreatedAt?.items || [];
  } catch (error) {
    logger.error('Error fetching scores from AppSync:', { error });
    throw new Error('Failed to fetch scores');
  }
}

/**
 * Creates a new monthly lifescore in AppSync.
 */
async function createLifescore(
  score: CreateMonthlyLifescoreInput
): Promise<any> {
  try {
    const result = (await appsyncClient.graphql({
      query: createMonthlyLifescore,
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

const getMonthlyLifeScoreQuery = /* GraphQL */ `
  query GetMonthlyLifescore($id: ID = "") {
    getMonthlyLifescore(id: $id) {
      id
      experienceScore
      familyScore
      financeScore
      friendScore
      healthScore
      learningScore
      mentalAndEmotionalScore
      missionScore
      partnerAndLoveScore
      spiritScore
      averageScorePercentage
      createdAt
      owner
      parentId
      updatedAt
    }
  }
`;

// GraphQL Queries and Mutations
const listMonthlyLifescoreByOwnerAndCreatedAt = /* GraphQL */ `
  query ListMonthlyLifescoreByOwnerAndCreatedAt($owner: String!, $eq: String!) {
    listMonthlyLifescoreByOwnerAndCreatedAt(
      owner: $owner
      createdAt: { eq: $eq }
    ) {
      items {
        averageScorePercentage
        createdAt
        experienceScore
        familyScore
        financeScore
        friendScore
        healthScore
        id
        learningScore
        mentalAndEmotionalScore
        missionScore
        owner
        parentId
        partnerAndLoveScore
        spiritScore
        updatedAt
      }
      nextToken
    }
  }
`;

const createMonthlyLifescore = /* GraphQL */ `
  mutation CreateMonthlyLifescore($input: CreateMonthlyLifescoreInput!) {
    createMonthlyLifescore(input: $input) {
      id
      owner
      createdAt
      updatedAt
    }
  }
`;
