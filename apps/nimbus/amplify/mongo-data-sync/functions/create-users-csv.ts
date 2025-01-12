// This task will connect to mongo iterate over all of the users.
// if the user is found in cognito then we will add that to a CSV file output
// if the users doesn't yet exist in cognito then we will run the create_elrond_user function to create the user in cognito, appsync, RC and braze.
// the id will then be added to our record set for migration.

// the output should be a final CSV with CognitoID to UUID so we can then parallelize all of the data objects to merge from Mongo into Appsync.
import { env } from '$amplify/env/create-users-csv';
import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { Context } from 'aws-lambda';
import * as AWS from 'aws-sdk';
import * as fs from 'fs';
import * as path from 'path';
import { parseFullName, upsertUserProfile } from '../../functions/auth/utils';
import { appsyncClient } from '../../functions/utils/appsync-client';
import {
  syncBrazeUserAttributes,
  SyncBrazeUserAttributes
} from '../../functions/utils/braze';
import { createUser, findUserByEmail } from '../../functions/utils/cognito';
import { upsertExternalIdentifier } from '../../functions/utils/external-identifiers';
import { getEnvVarBySuffix } from '../../utils/get-env-var-by-suffix';
import { formatPhoneNumber } from '../utils/formatPhoneNumber';
import { closeMongoClient, getDocumentCollection } from '../utils/mongo-util';
import { retryWithBackoff } from '../utils/retryWithBackoff';
import { isValidEmail } from './create-elrond-user';
import {
  migrateFirstPromoterId,
  updateRevenueCat
} from './third-party-user-migration';

const logger = new Logger({
  serviceName: 'CreateUsersCSV',
  logLevel: process.env.LOG_LEVEL as LogLevel
});

const S3_CLIENT = new AWS.S3();

// Environment Variables
const USER_POOL_ID = getEnvVarBySuffix(env, 'AUTH_USERPOOL_ID');
//const INPUT_BUCKET_NAME = process.env.INPUT_BUCKET_NAME!;
const DATABASE_NAME = process.env.DATABASE_NAME || 'GrowthDay';
const UUID_FILTER = process.env.UUID_FILTER || '';
const BATCH_START = parseInt(process.env.BATCH_START || '0', 10);
const BATCH_SIZE = parseInt(process.env.BATCH_SIZE || '1000', 10);
const DB_CONNECTION_URI = process.env.DB_CONNECTION_URI!;
const CDN_URL = process.env.CDN_URL || 'https://d2e4f6qtfbb8d8.cloudfront.net';
const BRAZE_API_KEY = process.env.BRAZE_API_KEY; //await getSSMParameter(`/shared/braze/api-key`);

// Global counter for new users created
let createCount = 0;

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
  'demoUser',
  'ianaTimezone',
  'zipCode',
  'profile.backgroundImageKey'
];

interface S3CSVWritterOutput {
  bucket: string;
  fileName: string;
  itemCount: number;
  createCount: number;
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
  const { bucket, file_name } = event;

  // Retrieve the connection URI from SSM Parameter Store
  //const connectionUri = await getParameter(
  //  '/amplify/nimbus/function/prod/mongodb/connection-uri'
  //);
  if (!DB_CONNECTION_URI) {
    logger.error('Connection URI not found');
    throw Error('ConnectionUri missing');
  }

  let client;
  let itemCount = 0;
  let skippedCount = 0;

  try {
    // Get the MongoDB collection and keep the client open during processing
    const { collection, client: mongoClient } = await getDocumentCollection(
      DB_CONNECTION_URI,
      DATABASE_NAME,
      'User',
      logger
    );
    client = mongoClient;

    const file_path = path.join('/tmp', file_name);

    // Open a write stream to write data to the CSV file incrementally
    const writeStream = fs.createWriteStream(file_path);
    const updatedHeaders = ['cognitoUserId', ...CSV_HEADERS];
    // Write the headers to the CSV file
    writeStream.write(`${updatedHeaders.join(',')}\n`);

    const query = UUID_FILTER ? { uuid: UUID_FILTER } : {};
    logger.info('Processing collection', { query, BATCH_START, BATCH_SIZE });

    const cursor = collection.find(query).skip(BATCH_START).limit(BATCH_SIZE);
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

      const uuid = doc['uuid'];
      const cognitoUserId = await getCognitoUser({ uuid, email, doc });

      if (cognitoUserId) {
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
        const updatedEntries = [cognitoUserId, ...row];
        writeStream.write(`${updatedEntries.join(',')}\n`);
      }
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
      Bucket: bucket,
      Key: file_name,
      Body: fs.createReadStream(file_path)
    }).promise();
    logger.info('CSV file uploaded to S3', {
      bucket: bucket,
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
    bucket: bucket,
    fileName: file_name,
    itemCount,
    createCount,
    skippedCount
  };
};

async function getCognitoUser({
  uuid,
  email,
  doc
}: {
  uuid: string;
  email: string;
  doc: any;
}): Promise<string> {
  const existingUser = await retryWithBackoff(
    () => findUserByEmail({ email, userPoolId: USER_POOL_ID }),
    logger
  );

  if (existingUser?.Username) {
    return existingUser?.Username;
  }

  // This users doesn't exist in Cognito
  logger.info(`User NOT_FOUND for email: ${email}`);

  // Check if we should just skip them.
  if (!isValidEmail(email)) {
    logger.warn('User does not have a valid email address', {
      email
    });
    return '';
  }
  // Skip test accounts
  if (
    email.includes('@yopmail') ||
    email.includes('@toptal') ||
    email.includes('@mailinator')
  ) {
    logger.warn('Skipping test email account', { email });
    return '';
  }

  // Call the create process for this users
  const userAttributes: any = getUserAttributes({ uuid, email, doc });

  logger.info('Creating new user', {
    email,
    userAttributes
  });
  const newUser = await retryWithBackoff(
    () =>
      createUser(
        {
          email,
          userPoolId: USER_POOL_ID,
          createdAt: doc['createTimestamp']
        },
        userAttributes
      ),
    logger
  );

  logger.info('New User created.', { newUser });
  // Increment global count.
  ++createCount;
  const cognitoUserId = newUser?.Username ?? '';
  let badges = {};
  // If the user is a growthday account then grant the team badge
  if (email.includes('@growthday.com') || email.includes('@hpxlife.com')) {
    logger.info('Granting team badge to growthday user', { email });

    badges = {
      growthday: true
    };
  }

  const createdDate = new Date(Number(doc['createTimestamp'])).toISOString();

  let normalizedProfileImageKey = undefined;
  const profileImageKey = doc['profileImageKey'];
  if (profileImageKey && profileImageKey?.trim().length > 0) {
    normalizedProfileImageKey = profileImageKey.trim();
  }

  let backgroundImage: string = doc['profile.backgroundImageKey'];
  logger.debug('background Image', { backgroundImage });
  let normalizedBackgroundImage = undefined;
  if (backgroundImage && backgroundImage?.trim().length > 0) {
    normalizedBackgroundImage = backgroundImage.trim();
  }

  logger.debug('Profile Images', {
    normalizedProfileImageKey,
    normalizedBackgroundImage
  });

  // Create the initial UserProfile for the user in 3.0
  const profilePromise = upsertUserProfile(
    cognitoUserId,
    {
      badges,
      displayName: userAttributes['name'],
      ...(normalizedProfileImageKey && {
        profileImage: {
          url: `${CDN_URL}/${encodeURIComponent(normalizedProfileImageKey)}`
        }
      }),
      ...(normalizedBackgroundImage && {
        cover: {
          url: `${CDN_URL}/${encodeURIComponent(normalizedBackgroundImage)}`
        }
      })
    },
    appsyncClient,
    logger,
    createdDate
  );

  await migrateFirstPromoterId(
    cognitoUserId,
    email,
    userAttributes['given_name'],
    userAttributes['family_name'],
    uuid
  );

  const attributes: SyncBrazeUserAttributes = {
    external_id: uuid,
    email: email,
    date_of_first_session: createdDate
  };

  logger.debug('user attributes', { userAttributes });
  const phone_number = userAttributes['phone_number'];
  if (phone_number && phone_number.trim().length > 3) {
    attributes.phone = phone_number;
  }

  logger.debug('given_name');
  if (
    userAttributes['given_name'] &&
    userAttributes['given_name']?.trim().length > 0
  ) {
    attributes.first_name = userAttributes['given_name'];
  }

  logger.debug('family_name');
  if (
    userAttributes['family_name'] &&
    userAttributes['family_name']?.trim().length > 0
  ) {
    attributes.last_name = userAttributes['family_name'];
  }

  logger.debug('zoneinfo');
  if (
    userAttributes['zoneinfo'] &&
    userAttributes['zoneinfo']?.trim().length > 0
  ) {
    attributes.time_zone = userAttributes['zoneinfo'];
  }

  logger.debug('iso2');
  if (doc['iso2'] && doc['iso2']?.trim().length > 0) {
    attributes.country = doc['iso2'];
  }

  logger.info('braze attributes', { attributes });
  const identifierPromises: Promise<void>[] = [
    upsertExternalIdentifier(cognitoUserId, 'UUID', uuid, logger),
    upsertExternalIdentifier(cognitoUserId, 'EMAIL', email, logger),
    updateRevenueCat(uuid, email, userAttributes['name'], phone_number),
    syncBrazeUserAttributes(attributes, BRAZE_API_KEY ?? '', logger)
  ];

  // Add Stripe ID upsert if it exists
  const stripeCustomerId = doc['stripeCustomerId'];
  if (stripeCustomerId) {
    const normalizedStripeId = stripeCustomerId.trim();
    if (normalizedStripeId) {
      logger.info('Stripe Id exists for user', { normalizedStripeId });
      identifierPromises.push(
        upsertExternalIdentifier(
          cognitoUserId,
          'STRIPE_GROWTHDAYINC',
          normalizedStripeId,
          logger
        )
      );
    }
  }

  // Wait for the profile and external identifiers to be created
  await Promise.all([profilePromise, ...identifierPromises]);

  return cognitoUserId;
}

function getUserAttributes({
  uuid,
  email,
  doc
}: {
  uuid: string;
  email: string;
  doc: any;
}) {
  const fullName = doc['fullName'];
  logger.debug('Parsing name', { fullName });
  const { given_name, family_name, name } = parseFullName(fullName, logger);

  logger.debug('Name', { given_name, family_name, name });
  // Collect various custom properties for Cognito
  let customUserProps: Record<string, string> = {};
  const phoneNumber: string = doc['phoneNumber'];
  const countryCode: string = doc['countryCode'];
  logger.debug('phone info', { phoneNumber, countryCode });

  if (phoneNumber) {
    // Normalize and set phone number with country code
    const normalizedPhoneNumber = phoneNumber?.trim();
    const normalizedCountryCode = countryCode?.trim();
    if (normalizedPhoneNumber) {
      const phoneNum = formatPhoneNumber(
        normalizedPhoneNumber,
        normalizedCountryCode
      );

      if (phoneNum) {
        customUserProps['phone_number'] = phoneNum;
      }
    }
  }

  let address: { [key: string]: string } = {};
  const zipCode = doc['zipCode'];
  logger.debug('zipCode', { zipCode });
  if (zipCode && zipCode?.trim().length > 0) {
    address['postal_code'] = zipCode.trim();
  }
  const country = doc['country'];
  const iso2 = doc['iso2'];
  logger.debug('country info', { country, iso2 });
  if (country && country.trim().length > 0) {
    address['country'] = country.trim();
  } else if (iso2 && iso2.trim().length > 0) {
    address['country'] = iso2.trim();
  }

  const ianaTimezone = doc['ianaTimezone'];
  logger.debug('ianaTimezone', { ianaTimezone });
  if (ianaTimezone) {
    let zoneinfo = ianaTimezone.trim();
    if (zoneinfo.length > 0) {
      customUserProps['zoneinfo'] = zoneinfo;
    }
  }

  return {
    given_name,
    family_name,
    name,
    'custom:uuid': uuid,
    'custom:migrated_user': 'true',
    'custom:profile_completed': 'true',
    email,
    email_verified: 'true',
    ...customUserProps
  };
}
