import { GraphQLResult } from '@aws-amplify/api-graphql';
import { Logger } from '@aws-lambda-powertools/logger';
import { UserType } from '@aws-sdk/client-cognito-identity-provider';
import { Client } from 'aws-amplify/api';
import { v4 as uuidv4 } from 'uuid';
import type { Schema } from '../../data/resource';
import { brazeAxios } from '../utils/braze';
import {
  linkSocialAccount,
  setUserPassword,
  updateUserAttributes
} from '../utils/cognito';
import { firstPromoterAxios } from '../utils/first-promoter';
import { generatePassword } from '../utils/generate-password';
import { checkKeycloakUserExists } from '../utils/keycloak';
import {
  CreateUserProfileInput,
  CreateUserProfileResponse,
  FirstpromoterUser,
  SetupBrazeAttributesInput,
  SetupCustomUuidInput,
  SetupFirstpromoterAccountInput
} from './pre-signup/types';

/**
 * Retrieves the profile picture URL from the given input.
 *
 * The input can be either:
 * - A URL string (Google).
 * - A JSON string containing an object with a `data` property that has a `url` field (Facebook).
 *
 * If the input is empty or cannot be parsed, an empty string is returned.
 *
 * @param input - The input string which can be a URL or a JSON string containing the URL.
 * @param logger - An instance of Logger used to log debug information during processing.
 * @returns The profile picture URL if the input is valid; otherwise, an empty string.
 */
export function getProfilePictureUrl(input: string, logger: Logger) {
  if (!input) {
    logger.debug('Empty input for profile picture URL');
    return '';
  }

  // First, try to parse the input as a URL.
  try {
    const url = new URL(input);
    logger.debug('Parsed URL successfully', { url: url.href });
    return url.href;
  } catch (error) {
    logger.debug('Input is not a valid URL, trying as JSON', { input });
  }

  // Second, try to parse the input as JSON.
  try {
    const json = JSON.parse(input);
    if (json.data?.url) {
      logger.debug('Extracted URL from JSON input', { url: json.data.url });
      return json.data.url;
    }
  } catch (error) {
    logger.debug('Failed to parse input as JSON', { input });
  }

  logger.warn('Input could not be parsed as URL or JSON', { input });
  return '';
}

/**
 * Transforms user name to capitalize the provider part (Google, Facebook, etc.)
 *
 * We need to transform the provider to have the first letters capitalized when used to call
 * `adminLinkProviderForUser`.
 *
 * Example providerName: "Facebook_12324325436" or "Google_1237823478"
 * @param userName The userName from Cognito event
 * @param logger - An instance of Logger used to log debug information during processing.
 * @returns Array with provider name and provider user ID
 */
export function parseProviderInfo(
  userName: string,
  logger: Logger
): [string, string] {
  let [providerName, providerUserId] = userName.split('_');
  providerName = providerName.charAt(0).toUpperCase() + providerName.slice(1);
  logger.debug('Parsed provider info', {
    providerName,
    providerUserId
  });
  return [providerName, providerUserId];
}

/**
 * Checks if a user exists in Keycloak by their email.
 *
 * This function queries Keycloak to determine if an account with the specified email
 * already exists. It logs the process details and returns the existence status of the user.
 *
 * @param email - The email address of the user to check.
 * @param logger - An instance of `Logger` used to log debug and error information during processing.
 * @returns A promise that resolves to `true` if the user exists in Keycloak, or `false` otherwise.
 * @throws Throws an error if there is an issue while querying Keycloak.
 */
export async function checkUserExistenceInKeycloak(
  email: string,
  logger: Logger
) {
  logger.debug('Checking Keycloak user existence', { email });
  try {
    const keycloakUserExists = await checkKeycloakUserExists(email);
    logger.debug('Keycloak user existence check result', {
      email,
      exists: keycloakUserExists.userExists
    });

    return keycloakUserExists.userExists;
  } catch (error: any) {
    logger.error('Error checking Keycloak user existence', {
      error: error.message
    });
    throw error;
  }
}

/**
 * Links a social account to an existing Cognito user.
 *
 * @param userPoolId - The user pool ID where the user resides.
 * @param user - The Cognito user to link the social account to.
 * @param providerName - The name of the social provider (e.g., Google, Facebook).
 * @param providerUserId - The user ID provided by the social provider.
 * @param logger - An instance of Logger used to log debug information during processing.
 * @throws Will throw an error if the social account linking fails.
 */
export async function linkUserSocialAccount(
  userPoolId: string,
  user: UserType,
  providerName: string,
  providerUserId: string,
  logger: Logger
) {
  logger.debug('Attempting to link social account', {
    userPoolId,
    providerName,
    providerUserId
  });
  try {
    const response = await linkSocialAccount({
      userPoolId,
      cognitoUsername: user.Username,
      providerName,
      providerUserId
    });
    logger.info('Social account linked', { response });
  } catch (error: any) {
    logger.error('Error linking social account', {
      errorMessage: error.message,
      errorStack: error.stack,
      user,
      providerName,
      providerUserId
    });
    throw error;
  }
}

/**
 * Sets a custom UUID attribute for the specified user in Cognito.
 *
 * @param input - The input object to setup custom uuid
 * @param logger - An instance of Logger used to log debug information during processing.
 * @throws Will throw an error if setting the custom UUID attribute fails.
 */
export async function setCustomUUID(
  input: SetupCustomUuidInput,
  logger: Logger
) {
  logger.debug('Setting custom UUID attribute for user', {
    input
  });
  const { userPoolId, customUuid, username } = input;
  try {
    await updateUserAttributes(
      { userPoolId, username },
      { 'custom:uuid': customUuid }
    );
    logger.info('Custom UUID attribute set', { username, customUuid });
  } catch (error: any) {
    logger.error('Error setting custom UUID attribute', {
      errorMessage: error.message,
      errorStack: error.stack,
      username,
      customUuid
    });
    throw error;
  }
}

/**
 * Sets a password for a new user in Cognito.
 *
 * @param userPoolId - The ID of the user pool where the user resides.
 * @param username - The Cognito username for which the password will be set.
 * @param logger - An instance of Logger used to log debug information during processing.
 * @throws Will throw an error if setting the password fails.
 */
export async function setPassword(
  userPoolId: string,
  username: string,
  logger: Logger
) {
  logger.debug('Setting password for new user', { userPoolId, username });
  try {
    await setUserPassword({
      userPoolId,
      username,
      password: generatePassword()
    });
    logger.info('Password set for new user', { username });
  } catch (error: any) {
    logger.error('Error setting password for new user', {
      errorMessage: error.message,
      errorStack: error.stack,
      username
    });
    throw error;
  }
}

export const createUserProfileQuery = /* GraphQL */ `
  mutation CreateUserProfile(
    $condition: ModelUserProfileConditionInput
    $input: CreateUserProfileInput!
  ) {
    createUserProfile(condition: $condition, input: $input) {
      createdAt
      displayName
      owner
    }
  }
`;

/**
 * Creates a user profile in the AppSync backend using the provided AppSync client.
 *
 * This function sends a GraphQL mutation to create a user profile with a unique public profile ID
 * based on the given `userId` and `displayName`. It logs the operation details, including
 * the GraphQL request and response.
 *
 * @param userId - The unique identifier of the user for whom the profile is being created.
 * @param input - Input object to create user profile.
 * @param appsyncClient - An instance of the AppSync client used to execute GraphQL operations.
 * @param logger - An instance of `Logger` used to log informational, debug, and error messages.
 *
 * @returns A promise that resolves to the GraphQL response containing details of the created user profile.
 * The response includes information such as `createdAt`, `displayName`, `profileImage` and `owner`.
 *
 * @throws Will throw an error if the GraphQL mutation fails, if the response contains errors, or if there
 * is an issue during the operation.
 */
export async function createUserProfile(
  userId: string,
  input: CreateUserProfileInput,
  appsyncClient: Client<Schema>,
  logger: Logger
): Promise<GraphQLResult<CreateUserProfileResponse>> {
  logger.info(`Starting to create user profile for userId: ${userId}`);

  const graphqlMutation = {
    query: createUserProfileQuery,
    variables: {
      input: { ...input, owner: userId, publicProfileId: uuidv4() }
    }
  };

  logger.debug('GraphQL mutation details', graphqlMutation);

  try {
    const response = (await appsyncClient.graphql(
      graphqlMutation
    )) as GraphQLResult<CreateUserProfileResponse>;

    logger.info('GraphQL mutation executed successfully');
    logger.debug('GraphQL mutation response', { response });

    if (response.errors?.length) {
      logger.error('GraphQL mutation returned errors', {
        errors: response.errors
      });
      throw new Error(response.errors.map((error) => error.message).join(', '));
    }

    logger.info(`User profile created successfully for userId: ${userId}`, {
      createdAt: response.data?.createUserProfile?.createdAt,
      displayName: response.data?.createUserProfile?.displayName,
      owner: response.data?.createUserProfile?.owner
    });

    return response;
  } catch (error: any) {
    logger.error('Error occurred while creating user profile', {
      errorMessage: error.message,
      errorStack: error.stack,
      userId
    });
    throw error;
  }
}

/**
 * Sets user attributes in Braze for the specified user ID.
 *
 * This function sends a POST request to Braze's `/users/track` endpoint to update user attributes.
 * It logs various stages of the operation, including the request details, success, and any errors encountered.
 *
 * @param input - User attributes input to be set in braze.
 * @param logger - An instance of Logger used to log informational and debug messages.
 *
 * @returns A promise that resolves to the response data from Braze's API, which includes details of the operation's success or failure.
 *
 * @throws Will throw an error if the API request fails.
 */
export async function setBrazeUserAttributes(
  input: SetupBrazeAttributesInput,
  logger: Logger
) {
  const { username, firstName, lastName, email } = input;

  logger.info(`Setting Braze user attributes for userId: ${username}`);
  logger.debug('Braze attributes to be set', { username, input });

  const attributes = {
    ...(firstName ? { first_name: firstName } : {}),
    ...(lastName ? { last_name: lastName } : {}),
    email
  };

  try {
    const response = await brazeAxios.post('/users/track', {
      attributes: [{ external_id: username, ...attributes }]
    });

    logger.info(
      `Successfully set Braze user attributes for userId: ${username}`
    );
    logger.debug('Braze response', { response: response.data });

    return response.data;
  } catch (error: any) {
    logger.error('Error setting Braze user attributes', {
      errorMessage: error.message,
      errorStack: error.stack,
      username,
      attributes
    });
    throw error;
  }
}

/**
 * Setup firstpromoter profile for user
 *
 * This function checks for existing firstpromoter account with given email.
 * If account exists, return firstpromoter id otherwise create one and return firstpromoter id
 *
 * @param input - Input object to setup firstpromoter account.
 * @param logger - An instance of Logger used to log informational and debug messages.
 *
 * @returns A promise that resolves firstpromoter account id.
 *
 * @throws Will throw an error if the API request fails.
 */
export async function setupFirstpromoterAccount(
  input: SetupFirstpromoterAccountInput,
  logger: Logger
) {
  const { firstName, lastName, customUuid, email } = input;

  logger.info(`Setting Firstpromoter account for email: ${email}`);
  logger.debug('Firstpromoter account to be setup', { email, input });

  let firstPromoterUser: FirstpromoterUser | undefined;

  try {
    logger.info('Attempting to find existing promoter with email');
    const { data: existingUser } = await firstPromoterAxios.get(
      '/promoters/show',
      {
        params: { promoter_email: email }
      }
    );
    firstPromoterUser = existingUser;
    logger.debug(`Firstpromoter account found with user email: ${email}`, {
      firstPromoterUser
    });
  } catch {}

  if (firstPromoterUser) {
    const needsUpdate =
      (!firstPromoterUser.profile?.first_name && firstName) ||
      (!firstPromoterUser.profile?.last_name && lastName) ||
      (!firstPromoterUser.cust_id && customUuid);

    if (needsUpdate) {
      logger.info('Updating firstpromoter account with missing properties');
      const { data: updatedUser } = await firstPromoterAxios.put(
        '/promoters/update',
        {
          id: firstPromoterUser.id,
          ...(!firstPromoterUser.profile?.first_name &&
            firstName && {
              first_name: firstName
            }),
          ...(!firstPromoterUser.profile?.last_name &&
            lastName && {
              last_name: lastName
            }),
          ...(!firstPromoterUser.cust_id &&
            customUuid && {
              new_cust_id: customUuid
            })
        }
      );

      firstPromoterUser = updatedUser;
      logger.debug(`Firstpromoter account updated`, {
        firstPromoterUser
      });
    }
  } else {
    logger.info(
      'Firstpromoter account not found, creating new user in firstpromoter'
    );
    const { data: newUser } = await firstPromoterAxios.post(
      '/promoters/create',
      {
        cust_id: customUuid,
        email,
        first_name: lastName,
        last_name: firstName
      }
    );
    firstPromoterUser = newUser;
    logger.debug(`Firstpromoter account created with user email: ${email}`, {
      firstPromoterUser
    });
  }

  if (!firstPromoterUser?.id) {
    logger.error('Referral program cannot be joined right now');
    throw new Error('REFERRAL_JOIN_ERROR');
  }

  return firstPromoterUser.id.toString();
}
