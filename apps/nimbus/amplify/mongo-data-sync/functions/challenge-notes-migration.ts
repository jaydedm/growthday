import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { GraphQLResult } from 'aws-amplify/api';
import { Context, Handler } from 'aws-lambda';
import type { Schema } from '../../data/resource';
import { appsyncClient } from '../../functions/utils/appsync-client';
import {
  transformChallengeProgress,
  UserChallenge
} from '../models/mongo/user-challenge';
import { closeMongoClient, getDocumentCollection } from '../utils/mongo-util';
import { createNote, getNote } from './note-migration';

const LOG_LEVEL = process.env.LOG_LEVEL || 'INFO';
const DATABASE_NAME = process.env.DATABASE_NAME || 'GrowthDay';
const DB_CONNECTION_URI = process.env.DB_CONNECTION_URI!;

const logger = new Logger({
  logLevel: LOG_LEVEL as LogLevel,
  serviceName: 'challenge-notes-migration'
});

type ConsolidatedNote = {
  content: string;
  createdAt: number;
};

/**
 * Migrates an existing user's replay notes from MongoDB to AppSync.
 */
export const handler: Handler<unknown, unknown> = async (
  event,
  context: Context
) => {
  logger.info('Received event', { event, context });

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
      'UserChallenges',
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
  let noNotesCount = 0;
  const cursor = collection.find({ uuid });

  for await (const doc of cursor) {
    ++itemCount;

    if (doc.uuid !== uuid) {
      logger.error('doc for incorrect user detected', { doc });
      throw new Error('Document belongs to a different user');
    }
    const userChallenge: UserChallenge = doc;

    if (
      !userChallenge.challengeNote ||
      userChallenge.challengeNote.length == 0
    ) {
      // No note for this event.
      ++noNotesCount;
      continue;
    }

    let skipCount = 0;
    let createCount = 0;
    let progressId = null;
    const transformed = transformChallengeProgress(
      userChallenge,
      cognitoUserId
    );

    if (transformed.id) {
      // Check if this already exists to avoid migrating the note again.
      const existing = await getChallengeProgress(
        cognitoUserId,
        transformed.id
      );
      progressId = transformed.id;

      if (!existing) {
        // Create a ChallengeProgress
        const response = await createChallengeProgress(transformed);

        if (response.id != progressId) {
          logger.error('Unable to create a stable ChallengeProgressID', {
            transformed,
            response
          });
          throw new Error('Unable to create a stable ChallengeProgressID');
        }
      }
    }

    if (progressId) {
      const note: Schema['Note']['createType'] = {
        content: userChallenge.challengeNote,
        pinnedState: userChallenge.pinned ? 'PINNED' : 'UNPINNED',
        parentType: 'CHALLENGE_PROGRESS',
        parentId: progressId,
        entityType: 'CHALLENGE',
        entityId:
          userChallenge?.cmsChallenge?.titleUid ??
          'challenge-no-longer-available',
        createdAt:
          userChallenge.noteTimestamp || userChallenge.createTimestamp
            ? new Date(
                userChallenge.createTimestamp || userChallenge.noteTimestamp
              ).toISOString()
            : new Date().toISOString(),
        owner: cognitoUserId
      };

      const existing = await getNote(
        cognitoUserId,
        transformed.entityId,
        progressId
      );

      if (existing) {
        logger.info('Skipping existing note', { existing });
        ++skipCount;
      } else {
        const createResponse = await createNote(note);
        logger.info('Successfully created Note', { createResponse });
        ++createCount;
      }
    }
  }

  logger.info('Processed document count', { itemCount });

  return {
    uuid,
    total: itemCount,
    skipped: skipCount,
    created: createCount,
    noNote: noNotesCount
  };
}

type ChallengeProgress = Schema['ChallengeProgress']['type'];
type CreateChallengeProgressInput = Schema['ChallengeProgress']['createType'];

export async function getChallengeProgress(
  owner: string,
  id: string
): Promise<ChallengeProgress | null> {
  try {
    logger.info('Looking for ChallengeProgress:', { owner, id });
    const result = (await appsyncClient.graphql({
      query: getChallengeProgressQuery,
      variables: { id }
    })) as GraphQLResult<any>;

    logger.info('Fetched entry from AppSync', { result });

    if (!result?.data?.getChallengeProgress) {
      return null;
    }

    return result?.data?.getChallengeProgress;
  } catch (error) {
    logger.error('Error fetching from AppSync:', { error });
    throw new Error('Failed to fetch');
  }
}

export async function createChallengeProgress(
  entry: CreateChallengeProgressInput
): Promise<any> {
  try {
    logger.info('Creating ChallengeProgress', { entry });
    const result = (await appsyncClient.graphql({
      query: createChallengeProgressQuery,
      variables: { input: entry }
    })) as GraphQLResult<any>;

    logger.info('Created progress', { result });

    if (result?.errors?.length) {
      throw new Error(`GraphQL errors: ${JSON.stringify(result.errors)}`);
    }

    return result.data.createChallengeProgress;
  } catch (error) {
    logger.error('Error creating ChallengeProgress in AppSync:', { error });
    throw new Error('Failed to create ChallengeProgress');
  }
}

const getChallengeProgressQuery = /* GraphQL */ `
  query GetChallengeProgress($id: ID!) {
    getChallengeProgress(id: $id) {
      id
      entityId
      owner
    }
  }
`;

const createChallengeProgressQuery = /* GraphQL */ `
  mutation CreateChallengeProgress($input: CreateChallengeProgressInput!) {
    createChallengeProgress(input: $input) {
      id
      entityId
      endTime
      createdAt
      completeTime
      coinsEarned
      owner
      startTime
      updatedAt
    }
  }
`;
