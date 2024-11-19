import { MongoClient, Document, Filter } from 'mongodb';
import { getParameter } from '@aws-lambda-powertools/parameters/ssm';

let mongoClientInstance: MongoClient | null = null;

export interface MongoDocument extends Document {
  _id: any;
}

// Creates and returns a MongoDB client instance.
export const getMongoClient = async (): Promise<MongoClient> => {
  if (!mongoClientInstance) {
    // If not initialized, retrieve the connection URI from SSM Parameter Store
    const connectionUri = await getParameter(
      '/amplify/nimbus/function/prod/mongodb/connection-uri'
    );
    if (!connectionUri) {
      throw new Error('MongoDB connection URI not found');
    }
    mongoClientInstance = new MongoClient(connectionUri);
    await mongoClientInstance.connect();
  }
  return mongoClientInstance;
};

// Closes the MongoDB client connection.
export const closeMongoClient = async (): Promise<void> => {
  if (mongoClientInstance) {
    await mongoClientInstance.close();
    mongoClientInstance = null;
  }
};

// Retrieves documents from a MongoDB collection with pagination.
export const getDocuments = async (
  databaseName: string,
  collectionName: string,
  filter: Filter<Document>,
  batchSize: number,
  skip: number
): Promise<MongoDocument[]> => {
  let client;
  try {
    client = await getMongoClient();
    const db = client.db(databaseName);
    const collection = db.collection(collectionName);

    const documents = await collection
      .find(filter)
      .skip(skip)
      .limit(batchSize)
      .toArray();

    return documents as MongoDocument[];
  } catch (error) {
    console.log(error);
    return [];
  } finally {
    if (client) {
      await client.close();
    }
  }
};
