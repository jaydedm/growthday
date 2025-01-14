import { env } from '$amplify/env/get-entitlements';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { AppSyncIdentityCognito } from 'aws-lambda/trigger/appsync-resolver';
import type { Schema } from '../../../../data/resource';
import { Logger } from '@aws-lambda-powertools/logger';
import { getEnvVarBySuffix } from '../../../../utils/get-env-var-by-suffix';
import { getUserAttributes } from '../../../utils/cognito';
import { assertAuthValidation } from '../../../utils/validations';
import { getCustomerInfo } from '../../../utils/revenue-cat';

// Initialize logger
const logger = new Logger({
  serviceName: 'GetEntitlementsHandler',
  logLevel: env.LOG_LEVEL as LogLevel
});

// Get User Pool ID from environment variables
const userPoolId = getEnvVarBySuffix(env, 'AUTH_USERPOOL_ID');

/**
 * Handler for the getEntitlements query.
 * Retrieves the entitlements for the authenticated user from RevenueCat.
 *
 * @param event - The AppSync event containing the query details and user identity.
 * @returns The user's entitlements and subscription information from RevenueCat.
 * @throws Error if the user's UUID is not found or if there's an issue retrieving the entitlements.
 */
export const handler: Schema['getEntitlements']['functionHandler'] = async (
  event
) => {
  logger.info('GetEntitlements handler started');

  try {
    // Validate that the request is authenticated
    assertAuthValidation(event);
    const { username } = event.identity as AppSyncIdentityCognito;

    logger.debug('Fetching user attributes', { username, userPoolId });

    // Retrieve user attributes from Cognito
    const userAttributes = await getUserAttributes({
      userPoolId,
      username
    });

    // Extract UUID of the user for RevenueCat API call
    const { 'custom:uuid': customUuid } = userAttributes;

    // If UUID not found, fallback to username
    // for 3.0 users, customUuid = username
    // for 2.0 users, customUuid will always exists
    const uuid = customUuid || username;

    // Check if UUID information is present
    if (!uuid) {
      logger.error('Missing UUID in user attributes');
      throw new Error('UUID_NOT_FOUND');
    }

    // Fetch and return customer info from RevenueCat
    return await getCustomerInfo(uuid);
  } catch (error) {
    // Log and rethrow any errors encountered during execution
    logger.error('Error in GetEntitlements handler', { error });
    throw error;
  }
};
