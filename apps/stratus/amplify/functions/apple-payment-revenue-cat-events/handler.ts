import {
  AppStoreServerAPIClient,
  Environment
} from '@apple/app-store-server-library';
import { SSMClient, GetParametersCommand } from '@aws-sdk/client-ssm';
import { SQSEvent, SQSRecord } from 'aws-lambda';
import axios from 'axios';
import { Logger } from '@aws-lambda-powertools/logger';

const logger = new Logger({
  logLevel: 'INFO',
  serviceName: 'AppleRevenueCatHandler'
});

/** RevenueCat API endpoint for receipt forwarding */
const REVENUECAT_RECEIPTS_URL = 'https://api.revenuecat.com/v1/receipts';
/** RevenueCat API endpoint for subscriber management */
const REVENUECAT_SUBSCRIBERS_URL = 'https://api.revenuecat.com/v1/subscribers';
/** GrowthDay API endpoint for user profile retrieval */
const GET_USER_PROFILE_URL =
  'https://api.growthday.com/users/getUserProfileForRevenueCatWebhook/APPLE?externalId=';

/** SSM Parameter Store paths for configuration values */
const SSM_PARAMS = {
  APPLE_ISSUER_ID: '/amplify/stratus/apple.issuer.id',
  APPLE_KEY_ID: '/amplify/stratus/apple.key.id',
  APPLE_BUNDLE_ID: '/amplify/stratus/apple.bundle.id',
  APPLE_KEY: '/amplify/stratus/apple.key',
  REVENUECAT_APPLE_API_KEY: '/shared/revenuecat/apple.api.key',
  REVENUECAT_GENERAL_API_KEY: '/shared/revenuecat/stripe.key',
  USER_PROFILE_API_KEY: '/amplify/stratus/user.profile.api.key'
} as const;

/** Start date for transaction history (January 1, 2021) */
const TRANSACTION_HISTORY_START_DATE = 1609498800;

/** Initialize SSM client */
const ssmClient = new SSMClient();

/**
 * Response structure for the Lambda function
 * @property statusCode - HTTP status code
 * @property body - Response body as a JSON string
 * @property batchItemFailures - Optional array of failed message identifiers
 */
interface APIResponse {
  statusCode: number;
  body: string;
  batchItemFailures?: { itemIdentifier: string }[];
}

/**
 * User profile data structure from GrowthDay API
 * @property uuid - Unique identifier for the user
 * @property fullName - User's full name
 * @property email - User's email address
 * @property phoneNumber - User's phone number
 */
interface UserProfile {
  uuid: string;
  fullName: string;
  email: string;
  phoneNumber: string;
}

/**
 * Structure of the Apple event received from SQS
 * @property unified_receipt - Contains receipt information
 * @property unified_receipt.latest_receipt_info - Array of receipt information
 */
interface AppleEvent {
  unified_receipt: {
    latest_receipt_info: Array<{
      original_transaction_id: string;
    }>;
  };
}

/**
 * Structure for SSM parameters used in the application
 * @property issuerId - Apple issuer ID
 * @property keyId - Apple key ID
 * @property bundleId - Apple bundle ID
 * @property encodedKey - Encoded Apple private key
 * @property revenueCatAppleApiKey - RevenueCat API key for Apple platform
 * @property revenueCatGeneralApiKey - RevenueCat general API key
 * @property userProfileApiKey - API key for user profile service
 */
interface SSMParameters {
  issuerId: string;
  keyId: string;
  bundleId: string;
  encodedKey: string;
  revenueCatAppleApiKey: string;
  revenueCatGeneralApiKey: string;
  userProfileApiKey: string;
}

/**
 * Processes a single record from the SQS event
 * @param record - Individual SQS record to process
 * @param ssmParams - SSM parameters for API authentication
 * @returns Promise resolving to message ID if failed, null if successful
 */
async function processSingleRecord(
  record: SQSRecord,
  ssmParams: SSMParameters
): Promise<string | null> {
  try {
    // Log the complete record at the start of processing
    logger.info('Processing record', {
      messageId: record.messageId,
      recordBody: record.body, // Log complete raw body
      parsedBody: JSON.parse(record.body) // Log parsed body
    });

    // Parse the original event
    const originalEvent = JSON.parse(record.body).detail
      .properties as AppleEvent;

    // Extract original transaction ID
    const originalTransactionId =
      originalEvent.unified_receipt.latest_receipt_info?.[0]
        ?.original_transaction_id;
    if (!originalTransactionId) {
      throw new Error('No original transaction ID found in event');
    }

    // Get user profile
    const userProfile = await getUserProfile(
      originalTransactionId,
      ssmParams.userProfileApiKey
    );
    if (!userProfile) {
      logger.warn('User profile not found', { originalTransactionId });
      return null;
    }

    // Initialize Apple API client
    const client = new AppStoreServerAPIClient(
      ssmParams.encodedKey,
      ssmParams.keyId,
      ssmParams.issuerId,
      ssmParams.bundleId,
      Environment.PRODUCTION
    );

    // Get transaction history
    logger.info('Fetching Apple transaction history', {
      originalTransactionId
    });
    const appleResponse = await client.getTransactionHistory(
      originalTransactionId,
      null,
      { startDate: TRANSACTION_HISTORY_START_DATE }
    );

    if (!appleResponse.signedTransactions?.length) {
      throw new Error('No transaction data found from Apple API');
    }

    const transactionData = appleResponse.signedTransactions[0];
    logger.info('Apple transaction data received', { transactionData });

    // Call RevenueCat receipts endpoint
    await axios.post(
      REVENUECAT_RECEIPTS_URL,
      {
        app_user_id: userProfile.uuid,
        fetch_token: transactionData
      },
      {
        headers: {
          'X-Platform': 'ios',
          Authorization: `Bearer ${ssmParams.revenueCatAppleApiKey}`,
          'Content-Type': 'application/json'
        }
      }
    );

    // Update subscriber attributes
    await axios.post(
      `${REVENUECAT_SUBSCRIBERS_URL}/${userProfile.uuid}/attributes`,
      {
        attributes: {
          $displayName: { value: userProfile.fullName },
          $email: { value: userProfile.email },
          $phoneNumber: { value: userProfile.phoneNumber }
        }
      },
      {
        headers: {
          Authorization: `Bearer ${ssmParams.revenueCatGeneralApiKey}`,
          'Content-Type': 'application/json'
        }
      }
    );

    logger.info('Successfully processed record', {
      messageId: record.messageId
    });
    return null;
  } catch (error) {
    logger.error('Error processing record', {
      error,
      messageId: record.messageId
    });
    return record.messageId;
  }
}

/**
 * Retrieves all required parameters from AWS Systems Manager Parameter Store
 * @returns Promise resolving to an object containing all SSM parameters
 * @throws Error if any required parameter is missing
 */
async function getSSMParameters(): Promise<SSMParameters> {
  const getParametersCommand = new GetParametersCommand({
    Names: Object.values(SSM_PARAMS),
    WithDecryption: true
  });

  const response = await ssmClient.send(getParametersCommand);
  if (
    !response.Parameters ||
    response.Parameters.length !== Object.keys(SSM_PARAMS).length
  ) {
    throw new Error('Failed to retrieve all required SSM parameters');
  }

  // Create a map of parameter name to value for easy lookup
  const parameterMap = new Map<string, string>();
  response.Parameters.forEach((param) => {
    if (param.Name && param.Value) {
      parameterMap.set(param.Name, param.Value);
    }
  });

  // Helper function to get parameter value or throw error if missing
  const getParam = (name: string): string => {
    const value = parameterMap.get(name);
    if (!value) {
      throw new Error(`Missing required SSM parameter: ${name}`);
    }
    return value;
  };

  // Explicitly map each parameter to its corresponding property
  const parameters: SSMParameters = {
    issuerId: getParam(SSM_PARAMS.APPLE_ISSUER_ID),
    keyId: getParam(SSM_PARAMS.APPLE_KEY_ID),
    bundleId: getParam(SSM_PARAMS.APPLE_BUNDLE_ID),
    encodedKey: getParam(SSM_PARAMS.APPLE_KEY),
    revenueCatAppleApiKey: getParam(SSM_PARAMS.REVENUECAT_APPLE_API_KEY),
    revenueCatGeneralApiKey: getParam(SSM_PARAMS.REVENUECAT_GENERAL_API_KEY),
    userProfileApiKey: getParam(SSM_PARAMS.USER_PROFILE_API_KEY)
  };

  return parameters;
}

/**
 * Retrieves user profile from GrowthDay API
 * @param transactionId - Apple transaction ID to lookup user
 * @param apiKey - API key for authentication
 * @returns Promise resolving to user profile or null if not found
 * @throws Error if API request fails
 */
async function getUserProfile(
  transactionId: string,
  apiKey: string
): Promise<UserProfile | null> {
  try {
    const response = await fetch(GET_USER_PROFILE_URL + transactionId, {
      method: 'GET',
      headers: {
        'x-api-key': apiKey,
        'Content-Type': 'application/json'
      }
    });

    if (response.ok) {
      const data = await response.json();
      return Object.keys(data).length ? data : null;
    }
    throw new Error(`HTTP error! Status: ${response.status}`);
  } catch (error) {
    logger.error('Error fetching user profile', { error, transactionId });
    throw error;
  }
}

/**
 * AWS Lambda handler for processing Apple subscription events
 *
 * This function processes Apple subscription events received through SQS.
 * It validates the subscription with Apple's API, updates RevenueCat,
 * and syncs user attributes. It supports batch processing of multiple
 * records and handles partial failures.
 *
 * @param event - SQS event containing one or more records to process
 * @returns Promise resolving to API response with status and results
 * @throws Error if batch processing fails completely
 */
export const handler = async (event: SQSEvent): Promise<APIResponse> => {
  logger.info('Received event with multiple records', {
    recordCount: event.Records.length
  });

  try {
    // Fetch all SSM parameters once for the batch
    const ssmParams = await getSSMParameters();

    // Process all records in parallel
    const results = await Promise.all(
      event.Records.map((record) => processSingleRecord(record, ssmParams))
    );

    // Filter out null results to get failed message IDs
    const failedMessageIds = results.filter(
      (messageId): messageId is string => messageId !== null
    );

    // Handle partial failures
    if (failedMessageIds.length > 0) {
      logger.warn('Some records failed processing', {
        failedCount: failedMessageIds.length,
        totalCount: event.Records.length
      });

      return {
        statusCode: 207,
        body: JSON.stringify({
          message: `Processed ${event.Records.length} records with ${failedMessageIds.length} failures`
        }),
        batchItemFailures: failedMessageIds.map((messageId) => ({
          itemIdentifier: messageId
        }))
      };
    }

    // All records processed successfully
    logger.info('Successfully processed all records', {
      recordCount: event.Records.length
    });

    return {
      statusCode: 200,
      body: JSON.stringify({
        message: `Successfully processed ${event.Records.length} records`
      })
    };
  } catch (error) {
    logger.error('Error processing batch', { error });
    throw error;
  }
};
