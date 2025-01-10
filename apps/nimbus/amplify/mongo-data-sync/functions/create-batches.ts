import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { getParameter } from '@aws-lambda-powertools/parameters/ssm';
import { Context } from 'aws-lambda';
import { closeMongoClient, getDocumentCollection } from '../utils/mongo-util';

const logger = new Logger({
  serviceName: 'CreateBatches',
  logLevel: process.env.LOG_LEVEL as LogLevel
});

interface Batches {
  batches: Batch[];
}
interface Batch {
  batch_start: number;
  batch_end: number;
}

// Environment Variables
const DATABASE_NAME = process.env.DATABASE_NAME!;
const BATCH_START = parseInt(process.env.BATCH_START || '0', 10);
const BATCH_SIZE = parseInt(process.env.BATCH_SIZE || '1000', 10);
const limit = parseInt(process.env.LIMIT || '10', 10);

export const handler = async (
  event: any,
  context: Context
): Promise<Batches> => {
  logger.info('Handler invoked', { event, context });
  logger.info('Limit = ', { limit });

  // Retrieve the connection URI from SSM Parameter Store
  const connectionUri = await getParameter(
    '/amplify/nimbus/function/prod/mongodb/connection-uri'
  );

  if (!connectionUri) {
    logger.error('Connection URI not found');
    throw Error('ConnectionUri missing');
  }

  let client;

  try {
    // Get the MongoDB collection and keep the client open during processing
    const { collection, client: mongoClient } = await getDocumentCollection(
      connectionUri,
      DATABASE_NAME,
      'User',
      logger
    );
    client = mongoClient;

    const totalDocs = await collection.countDocuments();
    logger.info('Number of Users', { totalDocs });

    // Ensure the MongoDB client connection is closed
    if (client) {
      closeMongoClient(client);
      client = null;
      logger.info('MongoDB client connection closed');
    }

    // Create the batches for processing.
    const batches: Batch[] = createBatches(totalDocs, BATCH_SIZE, limit);

    return { batches };
  } catch (error) {
    logger.error('Error processing documents', {
      error: error instanceof Error ? error.message : error,
      stack: error instanceof Error ? error.stack : undefined
    });
    throw error;
  } finally {
    // Ensure the MongoDB client connection is closed
    if (client) {
      closeMongoClient(client);
      client = null;
      logger.info('MongoDB client connection closed');
    }
  }
};

// Function to create batches
const createBatches = (
  totalDocs: number,
  batchSize: number,
  limit?: number
): Batch[] => {
  const batches: Batch[] = [];
  const max = limit ? Math.min(limit, totalDocs) : totalDocs;
  batches.push({
    batch_start: BATCH_START,
    batch_end: BATCH_START + Math.min(batchSize, max)
  });
  return batches;
};
