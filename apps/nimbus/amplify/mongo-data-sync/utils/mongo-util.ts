import { Logger } from '@aws-lambda-powertools/logger';
import { Collection, Document, Filter, MongoClient } from 'mongodb';

export interface MongoDocument extends Document {
  _id: any;
}

const MAX_RETRIES = 3;
const RETRY_DELAY_MS = 2000; // Initial delay in milliseconds

// Creates and returns a new MongoDB client instance.
export const getMongoClient = async (
  db_connection_uri: string,
  logger?: Logger
): Promise<MongoClient> => {
  if (!db_connection_uri) {
    throw new Error('MongoDB connection URI not found');
  }

  let client: MongoClient = new MongoClient(db_connection_uri);

  let attempts = 0;
  while (attempts < MAX_RETRIES) {
    try {
      await client.connect();
      logger?.info('MongoDB client connected');
      return client; // Return the client on successful connection
    } catch (error) {
      attempts++;
      logger?.error(`MongoDB connection attempt ${attempts} failed:`, {
        error
      });
      if (attempts >= MAX_RETRIES) {
        throw new Error('Failed to connect to MongoDB after several attempts');
      }
      await new Promise((resolve) =>
        setTimeout(resolve, RETRY_DELAY_MS * attempts)
      ); // Exponential backoff
    }
  }

  throw new Error('Unexpected error in MongoDB connection'); // This line should not be reachable
};

// Closes the MongoDB client connection.
export const closeMongoClient = async (client: MongoClient): Promise<void> => {
  if (client) {
    await client.close();
    console.log('MongoDB client connection closed');
  }
};

// Retrieves documents from a MongoDB collection with pagination.
export const getDocuments = async (
  db_connection_uri: string,
  databaseName: string,
  collectionName: string,
  filter: Filter<Document>,
  batchSize: number,
  skip: number
): Promise<MongoDocument[]> => {
  let client: MongoClient | null = null;
  try {
    client = await getMongoClient(db_connection_uri);
    const db = client.db(databaseName);
    const collection = db.collection(collectionName);

    const documents = await collection
      .find(filter)
      .skip(skip)
      .limit(batchSize)
      .toArray();

    return documents as MongoDocument[];
  } catch (error) {
    console.error('Error retrieving documents:', error);
    return [];
  } finally {
    if (client) {
      await closeMongoClient(client);
    }
  }
};

/**
 * Retrieves a MongoDB collection.
 * The caller is responsible for closing the client when finished with the collection.
 *
 * @param databaseName - The name of the MongoDB database.
 * @param collectionName - The name of the collection to retrieve.
 * @returns The MongoDB collection and client instance.
 */
export const getDocumentCollection = async (
  db_connection_uri: string,
  databaseName: string,
  collectionName: string,
  logger: Logger
): Promise<{ collection: Collection<Document>; client: MongoClient }> => {
  try {
    const client = await getMongoClient(db_connection_uri, logger);
    const db = client.db(databaseName);
    const collection = db.collection(collectionName);

    logger.info('collection connected', {
      collectionName: collection.collectionName,
      dbname: collection.dbName
    });

    // Return both the collection and the client to the caller
    return { collection, client };
  } catch (error) {
    console.error('Error getting document collection:', error);
    throw error; // Let the caller handle this error
  }
};
