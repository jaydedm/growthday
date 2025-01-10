import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { getParameter } from '@aws-lambda-powertools/parameters/ssm';
import { Context } from 'aws-lambda';
import * as AWS from 'aws-sdk';
import * as fs from 'fs';
import * as path from 'path';
import { closeMongoClient, getDocumentCollection } from '../utils/mongo-util';

const logger = new Logger({
  serviceName: 'GenerateCSVFromMongo',
  logLevel: process.env.LOG_LEVEL as LogLevel
});

const S3_CLIENT = new AWS.S3();

// Environment Variables
const INPUT_BUCKET_NAME = process.env.INPUT_BUCKET_NAME!;
const DATABASE_NAME = process.env.DATABASE_NAME!;
const UUID_FILTER = process.env.UUID_FILTER || '';

// Static list of fields to be included in the CSV
const CSV_HEADERS = [
  'id',
  'createTimestamp',
  'updateTimestamp',
  'deleteTimestamp',
  'uuid',
  'email',
  'fullName',
  'phoneNumber',
  'countryCode',
  'currentCoinCount',
  'iso2',
  'region',
  'country',
  'profileImageKey',
  'stripePriceId',
  'stripeCustomerId',
  'stripeSubscriptionId',
  'paymentSystem',
  'firstPromoterCustomerId',
  'firstPromoterAuthKey',
  'subscriptionPlanName',
  'level',
  'paypalEmail',
  //'keycloakUserUuid',
  'demoUser',
  'ianaTimezone',
  'zipCode',
  //'appleSubscriptionId',
  //'applePlanId',
  //'subscriptionExpiry',
  //'planFrequency',
  //'kajabiUser',
  //'trialPeriodEnd',
  //'signupOfferId',
  //'signupOfferName',
  'profile.backgroundImageKey'
  //'subscriptionPlatform',
  //'giftSubscriptionBuyerEmail',
  //'giftSubscriptionSignupToken',
  //'signupType',
  //'signupId',
  //'campaignId',
  //'ipAddress',
  //'currentBadgeCount',
  //'currentCertificateCount',
  //'enterpriseUser',
  //'flowId',
  //'partnerId',
  //'partnerSku',
  //'partnerRenewalSku',
  //'partnerSubscriptionId',
  //'partnerSubscriptionPlanId',
  //'partnerSubscriptionStart',
  //'partnerSubscriptionRenewed',
  //'teamId',
  //'isSubscriptionCancelled',
  //'isPartnerUser',
  //'isTeamUser'
];

interface S3CSVWritterOutput {
  bucket: string;
  fileName: string;
  itemCount: number;
  skippedCount: number;
}

/**
 * AWS Lambda handler function to extract users from MongoDB
 *
 * This Lambda will grab the UserDocuments, convert them to CSV, and drop the file
 * into the S3 bucket for parallel processing of those users.
 *
 * @param event - Generic JSON event trigger
 * @param context - Lambda context
 */
export const handler = async (
  event: any,
  context: Context
): Promise<S3CSVWritterOutput> => {
  logger.info('Handler invoked', { event, context });
  const { file_name } = event;
  const batch_start: number = parseInt(event.batch_start);
  const batch_end: number = parseInt(event.batch_end);

  // Retrieve the connection URI from SSM Parameter Store
  const connectionUri = await getParameter(
    '/amplify/nimbus/function/prod/mongodb/connection-uri'
  );
  if (!connectionUri) {
    logger.error('Connection URI not found');
    throw Error('ConnectionUri missing');
  }

  let client;
  let itemCount = 0;
  let skippedCount = 0;

  try {
    // Get the MongoDB collection and keep the client open during processing
    const { collection, client: mongoClient } = await getDocumentCollection(
      connectionUri,
      DATABASE_NAME,
      'User',
      logger
    );
    client = mongoClient;

    const file_path = path.join('/tmp', file_name);

    // Open a write stream to write data to the CSV file incrementally
    const writeStream = fs.createWriteStream(file_path);
    writeStream.write(`${CSV_HEADERS.join(',')}\n`);

    const query = UUID_FILTER ? { uuid: UUID_FILTER } : {};
    logger.info('Processing collection', { query });

    const cursor = collection
      .find(query)
      .skip(batch_start)
      .limit(batch_end - batch_start);
    for await (const doc of cursor) {
      ++itemCount;

      const email = doc['email'];
      if (
        !email ||
        email.includes('@yopmail') ||
        email.includes('@toptal') ||
        email.includes('@mailinator')
      ) {
        logger.warn('Skipping test email account', { email });
        ++skippedCount;
        continue;
      }
      // Extract fields for the CSV row
      const row = CSV_HEADERS.map((header) => {
        // Handle nested fields like 'profile.backgroundImageKey'
        if (header.includes('.')) {
          const [firstKey, ...restKeys] = header.split('.');
          let value = doc[firstKey];
          for (const key of restKeys) {
            value = value ? value[key] : null;
          }
          return value !== undefined && value !== null ? `"${value}"` : '""';
        }
        // Handle normal fields
        const value = doc[header];
        return value !== undefined && value !== null ? `"${value}"` : '""';
      });

      // Write the row to the file immediately to save memory
      writeStream.write(`${row.join(',')}\n`);
    }

    // Ensure the MongoDB client connection is closed
    if (client) {
      closeMongoClient(client);
      logger.info('MongoDB client connection closed');
      client = null;
    }

    // Close the write stream
    writeStream.end();

    logger.info(`${itemCount} Users written to CSV file`);

    // Wait until the write stream finishes writing all rows
    await new Promise<void>((resolve, reject) => {
      writeStream.on('finish', resolve);
      writeStream.on('error', reject);
    });

    logger.info('CSV file written to temporary path', { filePath: file_path });

    // Upload file to S3
    await S3_CLIENT.upload({
      Bucket: INPUT_BUCKET_NAME,
      Key: file_name,
      Body: fs.createReadStream(file_path)
    }).promise();
    logger.info('CSV file uploaded to S3', {
      bucket: INPUT_BUCKET_NAME,
      key: file_name
    });
  } catch (error) {
    logger.error('Error processing documents:', { error });
    throw error;
  } finally {
    // Ensure the MongoDB client connection is closed
    if (client) {
      closeMongoClient(client);
      logger.info('MongoDB client connection closed');
      client = null;
    }
  }

  return {
    bucket: INPUT_BUCKET_NAME,
    fileName: file_name,
    itemCount,
    skippedCount
  };
};
