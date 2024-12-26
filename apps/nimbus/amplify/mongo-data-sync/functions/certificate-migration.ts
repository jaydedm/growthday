import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { GraphQLResult } from 'aws-amplify/api';
import { Context, Handler } from 'aws-lambda';
import type { Schema } from '../../data/resource';
import { appsyncClient } from '../../functions/utils/appsync-client';
import {
  AchievementCertificate,
  CreateCertificateInput,
  transformCertificate
} from '../models/mongo/achievement-certificate';
import { closeMongoClient, getDocumentCollection } from '../utils/mongo-util';

type CertificateModel = Schema['CourseCertificate']['type'];

const LOG_LEVEL = process.env.LOG_LEVEL || 'INFO';
const DATABASE_NAME = process.env.DATABASE_NAME || 'GrowthDay';
const DB_CONNECTION_URI = process.env.DB_CONNECTION_URI!;

const logger = new Logger({
  logLevel: LOG_LEVEL as LogLevel,
  serviceName: 'certificate-migration'
});

/**
 * Migrates an existing user's daily scores from MongoDB to AppSync.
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
      'AchievementCertificate',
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
      logger.error('Certificate for incorrect user detected', { doc });
      throw new Error('Document belongs to a different user');
    }
    const certificate: AchievementCertificate = doc;
    logger.info('Certificate doc retrieved', {
      certificate
    });
    const transformed = transformCertificate(certificate, cognitoUserId);

    const existing = await getCertificate(cognitoUserId, transformed.entityId);
    logger.info('Skipping existing certificate', {
      existing
    });

    if (existing) {
      logger.info('Skipping existing certificate', {
        existing
      });
      ++skipCount;
    } else {
      const createResponse = await createCertificate(transformed);
      logger.info('Successfully created cert', { createResponse });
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

export async function getCertificate(
  owner: string,
  entityId: string
): Promise<CertificateModel | null> {
  try {
    logger.info('Looking for certificate:', { entityId, owner });
    const result = (await appsyncClient.graphql({
      query: getCourseCertificateQuery,
      variables: { entityId, owner }
    })) as GraphQLResult<any>;

    logger.debug('Fetched certificate from AppSync', { result });

    return result?.data?.getCourseCertificate;
  } catch (error) {
    logger.error('Error fetching certificate from AppSync:', { error });
    throw new Error('Failed to fetch certificate');
  }
}

/**
 * Creates a new daily lifescore in AppSync.
 */
export async function createCertificate(
  certificate: CreateCertificateInput
): Promise<any> {
  try {
    logger.info('Creating certificate', { certificate });
    const result = (await appsyncClient.graphql({
      query: createCourseCertificateQuery,
      variables: { input: certificate }
    })) as GraphQLResult<any>;

    if (result?.errors?.length) {
      throw new Error(`GraphQL errors: ${JSON.stringify(result.errors)}`);
    }

    return result;
  } catch (error) {
    logger.error('Error creating certificate in AppSync:', { error });
    throw new Error('Failed to create certificate');
  }
}

const getCourseCertificateQuery = /* GraphQL */ `
  query GetCourseCertificate($entityId: String!, $owner: String!) {
    getCourseCertificate(entityId: $entityId, owner: $owner) {
      owner
      entityId
      createdAt
      image {
        url
      }
    }
  }
`;

const createCourseCertificateQuery = /* GraphQL */ `
  mutation CreateCourseCertificate($input: CreateCourseCertificateInput!) {
    createCourseCertificate(input: $input) {
      entityId
      owner
      createdAt
    }
  }
`;
