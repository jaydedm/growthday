import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { GraphQLResult } from 'aws-amplify/api';
import { Context, Handler } from 'aws-lambda';
import { S3 } from 'aws-sdk';
import axios from 'axios';
import type { Schema } from '../../data/resource';
import { appsyncClient } from '../../functions/utils/appsync-client';
import { MongoJournal, transformJournal } from '../models/mongo/journal';
import { EncryptionUtil } from '../utils/encryption-util';
import { closeMongoClient, getDocumentCollection } from '../utils/mongo-util';

type Journal = Schema['Journal']['type'];
type CreateJournalInput = Schema['Journal']['createType'];

const LOG_LEVEL = process.env.LOG_LEVEL || 'INFO';
const DATABASE_NAME = process.env.DATABASE_NAME || 'GrowthDay';
const DB_CONNECTION_URI = process.env.DB_CONNECTION_URI!;
const GD_API_URL = process.env.GD_API_URL!;
const S3_BUCKET_NAME = process.env.S3_BUCKET_NAME!;
const JOURNAL_BUCKET_NAME = process.env.JOURNAL_BUCKET_NAME!;
const s3 = new S3();

const logger = new Logger({
  logLevel: LOG_LEVEL as LogLevel,
  serviceName: 'journal-migration'
});

/**
 * Migrates an existing user's monthly scores from MongoDB to AppSync.
 */
export const handler: Handler<unknown, unknown> = async (
  event,
  context: Context
) => {
  logger.debug('Received event', { event, context });
  await EncryptionUtil.initialize(
    '/amplify/nimbus/function/prod/journal/encryption-key'
  );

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
      'DailyJournal',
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
    const mongoJournal = doc as MongoJournal;
    ++itemCount;

    if (doc.uuid !== uuid) {
      logger.error('Assessment for incorrect user detected', { doc });
      throw new Error('Document belongs to a different user');
    }
    //logger.debug('Mongo journal', { mongoJournal });

    let transformed = transformJournal(mongoJournal, cognitoUserId, logger);

    if (!transformed.id) {
      logger.warn('Transformed Journal has no id', { transformed });
      ++skipCount;
      continue;
    }

    const existingJournal = await getJournal(cognitoUserId, transformed.id);

    if (existingJournal) {
      logger.info('Skipping existing', {
        existingJournal
      });
      ++skipCount;
    } else {
      // If the journal has images we have to request the presigned URL from the API
      // to download the images and put into S3 keys for 3.0
      if (mongoJournal?.photosIds) {
        logger.info('Journal has images', { id: transformed.id });

        // Call the API to get the presigned URL
        const photoIds = Object.values(mongoJournal.photosIds);
        for (const photoId of photoIds) {
          try {
            logger.info('Fetching photo object', { photoId });

            // Get the object from S3
            const s3Object = await s3
              .getObject({
                Bucket: JOURNAL_BUCKET_NAME,
                Key: photoId
              })
              .promise();

            const file = Buffer.from(s3Object.Body as Uint8Array);
            const when = new Date(mongoJournal.createTimestamp);
            const path = [
              'migrated', // Special folder for migrated images
              cognitoUserId,
              'journal',
              when.getFullYear(),
              when.getMonth(),
              `${when.getTime()}-${photoId.toLowerCase()}`
            ].join('/');

            await s3
              .putObject({
                Bucket: S3_BUCKET_NAME,
                Key: path,
                Body: file,
                ContentType: s3Object.ContentType
              })
              .promise();
            if (!transformed.images) {
              transformed.images = [];
            }
            transformed.images.push({
              s3Key: path
            });
            logger.info('Successfully uploaded image to S3', { path });
          } catch (error: any) {
            logger.error('Error uploading image to S3', { error });
            // Skip error if image couldn't be found, keep throwing error if some other error
            if (error.name !== 'NoSuchKey') {
              throw error;
            }
          }
        }
      }

      logger.debug('CreateJournalInput', { transformed });
      const createResponse = await createJournal(transformed);
      logger.info('Successfully created journal', { createResponse });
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

async function getJournal(owner: string, id: string): Promise<Journal | null> {
  try {
    logger.debug('Looking for id:', { id });
    const result = (await appsyncClient.graphql({
      query: getJournalQuery,
      variables: { id }
    })) as GraphQLResult<any>;

    logger.debug('Fetched from AppSync', { result });

    return result?.data?.getJournal;
  } catch (error) {
    logger.error('Error fetching from AppSync:', { error });
    throw new Error('Failed to fetch scores');
  }
}

/**
 * Creates a new monthly lifescore in AppSync.
 */
async function createJournal(input: CreateJournalInput): Promise<any> {
  try {
    const result = (await appsyncClient.graphql({
      query: createJournalQuery,
      variables: { input }
    })) as GraphQLResult<any>;

    if (result?.errors?.length) {
      throw new Error(`GraphQL errors: ${JSON.stringify(result.errors)}`);
    }

    return result;
  } catch (error) {
    logger.error('Error creating in AppSync:', { error });
    throw new Error('Failed to create journal');
  }
}

const getJournalQuery = /* GraphQL */ `
  query GetJournal($id: ID = "") {
    getJournal(id: $id) {
      id
      owner
    }
  }
`;

const createJournalQuery = /* GraphQL */ `
  mutation CreateJournal($input: CreateJournalInput!) {
    createJournal(input: $input) {
      id
      owner
      createdAt
      updatedAt
    }
  }
`;

async function getImageUrls(
  journalId: string
): Promise<string[] | Record<string, string>> {
  const axiosGrowthDay = axios.create({
    withCredentials: true,
    baseURL: GD_API_URL,
    headers: {
      'Content-Type': 'application/json;charset=UTF-8'
    }
  });
  return axiosGrowthDay
    .get<Record<string, string>>(`/journals/photo/DailyJournal/${journalId}`)
    .then((res) => res.data);
}
