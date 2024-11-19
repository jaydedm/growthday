import { SendMessageCommand, SQSClient } from '@aws-sdk/client-sqs';
import { APIGatewayProxyResult, SNSMessage, SQSEvent } from 'aws-lambda';
import { findUserByEmail } from '../../functions/utils/cognito';
import { Logger } from '@aws-lambda-powertools/logger';
import { getMongoClient, MongoDocument } from '../utils/mongo-util';
import { runGraphqlQuery } from '../../strapi-data-sync/functions/sqs/utils/run-graphql-query';
import { getQueryForCreate } from '../utils/appsync-util';
import { getDocuments } from '../utils/mongo-util';

// Initialize the SQS client for sending messages to the Dead Letter Queue
const sqsClient = new SQSClient();

// Define the structure of the SQS message body
export interface SQSMessageBody {
  uuid: string;
  email: string;
}

// Configuration interface for the migration process
export interface MigrationConfig {
  logger: Logger;
  userPoolId: string;
  databaseName: string;
  collectionName: string;
  appsyncModel: string;
  deadLetterQueueUrl: string;
  batchSize: number;
  transformFunction: (doc: any, cognitoUserId: string) => any;
}

// Sends a message to the Dead Letter Queue when document processing fails
async function sendToDLQ(
  message: any,
  deadLetterQueueUrl: string
): Promise<void> {
  const command = new SendMessageCommand({
    QueueUrl: deadLetterQueueUrl,
    MessageBody: JSON.stringify(message)
  });
  await sqsClient.send(command);
}

// Processes a batch of documents, transforming them and sending to AppSync
async function processBatch(
  documents: MongoDocument[],
  cognitoUserId: string | null,
  config: MigrationConfig
): Promise<void> {
  // Check cognitoUserId is present
  if (!cognitoUserId) {
    config.logger.warn('Processing batch without cognitoUserId');
    return;
  }

  // Transform MongoDB documents to AppSync format
  const transformedDocuments = documents.map((doc) =>
    config.transformFunction(doc, cognitoUserId)
  );

  // Prepare GraphQL mutations for each transformed document
  const graphqlPromises = transformedDocuments.map((doc) => {
    config.logger.info(doc);
    config.logger.info(getQueryForCreate(config.appsyncModel));

    return runGraphqlQuery(
      getQueryForCreate(config.appsyncModel),
      config.logger,
      {
        input: doc
      }
    );
  });

  const results = await Promise.allSettled(graphqlPromises);

  // Process the results, logging successes and sending failures to DLQ
  for (let i = 0; i < results.length; i++) {
    if (results[i].status === 'rejected') {
      config.logger.error(
        `Failed to process document: ${JSON.stringify(documents[i])}`,
        { error: (results[i] as PromiseRejectedResult).reason }
      );
      await sendToDLQ(
        {
          document: documents[i],
          error: (results[i] as PromiseRejectedResult).reason,
          cognitoUserId
        },
        config.deadLetterQueueUrl
      );
    } else {
      config.logger.info(
        `Successfully processed document: ${documents[i]._id}`
      );
    }
  }
}

// Main handler for the migration process
export async function migrationHandler(
  event: SQSEvent,
  config: MigrationConfig
): Promise<APIGatewayProxyResult> {
  try {
    // Extract email and uuid from the SQS message
    config.logger.info(`Received event: ${JSON.stringify(event)}`);

    const snsMessage: SNSMessage = JSON.parse(event.Records[0].body);
    const messageContent: SQSMessageBody = JSON.parse(snsMessage.Message);
    const { uuid, email }: SQSMessageBody = messageContent;

    config.logger.info(
      `Processing migration for UUID: ${uuid}, Email: ${email}`
    );

    // connect mongo db
    await getMongoClient();

    // Lookup the Cognito user by email
    let user;
    try {
      user = await findUserByEmail({ email, userPoolId: config.userPoolId });
      config.logger.debug('User lookup result', { email, found: !!user });
    } catch (error: any) {
      config.logger.error('Error finding user by email', {
        error: error.message
      });
      throw error;
    }

    // Abort migration if user is not found
    if (!user) {
      config.logger.warn(`User not found for email: ${email}`);
      return { statusCode: 400, body: 'User not found' };
    }

    let hasMoreDocuments = true;
    let skip = 0;

    // Process documents in batches until all are migrated
    while (hasMoreDocuments) {
      const documents = await getDocuments(
        config.databaseName,
        config.collectionName,
        { uuid },
        config.batchSize,
        skip
      );

      if (documents.length === 0) {
        hasMoreDocuments = false;
      } else {
        await processBatch(documents, user.Username || null, config);
        skip += documents.length;
      }
    }

    config.logger.info(`Migration completed for UUID: ${uuid}`);
    return { statusCode: 200, body: 'Migration completed successfully' };
  } catch (error) {
    config.logger.error('Error in lambda execution:', { error });
    throw error;
  }
}
