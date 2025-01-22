import { GraphQLResult } from '@aws-amplify/api-graphql';
import { Logger } from '@aws-lambda-powertools/logger';
import { UserType } from '@aws-sdk/client-cognito-identity-provider';
import { Client } from 'aws-amplify/api';
import { v4 as uuidv4 } from 'uuid';
import type { Schema } from '../../data/resource';
import { transformReferralCode } from '../../utils/referral-code';
import { brazeAxios } from '../utils/braze';
import { linkSocialAccount, updateUserAttributes } from '../utils/cognito';
import { upsertExternalIdentifier } from '../utils/external-identifiers';
import { firstPromoterAxios } from '../utils/first-promoter';
import {
  CreateUserProfileInput,
  CreateUserProfileResponse,
  FirstpromoterUser,
  GetUserProfileResponse,
  SetupBrazeAttributesInput,
  SetupCustomUuidInput,
  SetupFirstpromoterAccountInput,
  UpdateUserProfileResponse
} from './pre-sign-up/types';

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
  switch (providerName) {
    case 'google':
      providerName = 'Google';
      break;
    case 'facebook':
      providerName = 'Facebook';
      break;
    case 'signinwithapple': {
      providerName = 'SignInWithApple';
      break;
    }
    default:
      break;
  }
  logger.debug('Parsed provider info', {
    providerName,
    providerUserId
  });
  return [providerName, providerUserId];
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

export const createUserProfileQuery = /* GraphQL */ `
  mutation CreateUserProfile(
    $condition: ModelUserProfileConditionInput
    $input: CreateUserProfileInput!
  ) {
    createUserProfile(condition: $condition, input: $input) {
      owner
      displayName
    }
  }
`;

export const updateUserProfileQuery = /* GraphQL */ `
  mutation UpdateUserProfile(
    $condition: ModelUserProfileConditionInput
    $input: UpdateUserProfileInput!
  ) {
    updateUserProfile(condition: $condition, input: $input) {
      owner
      displayName
    }
  }
`;

const getUserProfileQuery = /* GraphQL */ `
  query GetUserProfile($owner: String!) {
    getUserProfile(owner: $owner) {
      owner
      displayName
      profileImage {
        cdnId
        height
        url
        width
      }
    }
  }
`;

type UpsertUserProfileResponse = {
  operation: 'CREATE' | 'UPDATE';
  data: GraphQLResult<CreateUserProfileResponse | UpdateUserProfileResponse>;
};

/**
 * Creates or updates a user profile in AppSync.
 *
 * First checks if the user already has a profile. If they do, we'll update it
 * with the new info. If not, we'll create a new one with a random public ID.
 * Keeps track of what's happening through logs.
 *
 * @param userId - User's ID we're setting up the profile for
 * @param input - New profile info we want to save
 * @param appsyncClient - AppSync client to talk to the backend
 * @param logger - Logger to keep track of what's happening
 *
 * @returns Promise with:
 * - operation: Either 'CREATE' (new profile) or 'UPDATE' (existing profile)
 * - data: The saved profile info like:
 *   - when it was created/updated
 *   - display name
 *   - profile picture
 *   - who owns it
 *   If it's a new profile, you'll also get the public profile ID we generated
 *
 * @throws Throws an error (FAILED_TO_UPSERT_USER_PROFILE) if something goes wrong, like:
 * - Can't reach the backend
 * - Profile check fails
 * - Database issues
 * - Any other problems saving the data
 *
 * @example
 * ```typescript
 * try {
 *   const result = await upsertUserProfile(
 *     'user123',
 *     { displayName: 'John Doe' },
 *     appsyncClient,
 *     logger
 *   );
 *
 *   if (result.operation === 'CREATE') {
 *     // Do something with the new profile
 *   } else {
 *     // Handle the updated profile
 *   }
 * } catch (error) {
 *   // Deal with any errors
 * }
 * ```
 */
export async function upsertUserProfile(
  userId: string,
  input: CreateUserProfileInput,
  appsyncClient: Client<Schema>,
  logger: Logger,
  createdAt?: string
): Promise<UpsertUserProfileResponse> {
  logger.info('upsert Input', { userId, input, createdAt });
  logger.info(`Starting to upsert user profile for userId ${userId}`, {
    input
  });

  try {
    // First, check if profile exists
    const getUserResult = (await appsyncClient.graphql({
      query: getUserProfileQuery,
      variables: { owner: userId }
    })) as GraphQLResult<{ getUserProfile: GetUserProfileResponse | null }>;

    const profileExists = !!getUserResult.data?.getUserProfile;
    logger.info('Profile existence check', {
      userId,
      profileExists,
      getUserResult
    });

    if (profileExists) {
      // Update existing profile
      logger.info('Updating existing user profile', { userId });

      const updateMutation = {
        query: updateUserProfileQuery,
        variables: {
          input: {
            owner: userId,
            ...input,
            createdAt
          }
        }
      };

      logger.info('GraphQL update mutation details', updateMutation);

      const updateResponse = (await appsyncClient.graphql(
        updateMutation
      )) as GraphQLResult<UpdateUserProfileResponse>;

      if (updateResponse.errors?.length) {
        logger.error('GraphQL update mutation returned errors', {
          errors: updateResponse.errors
        });
        throw new Error(
          updateResponse.errors.map((error) => error.message).join(', ')
        );
      }

      logger.info(`User profile updated successfully for userId: ${userId}`, {
        displayName: updateResponse.data?.updateUserProfile?.displayName,
        owner: updateResponse.data?.updateUserProfile?.owner
      });

      return {
        operation: 'UPDATE',
        data: updateResponse
      };
    } else {
      // Create new profile
      logger.info('Creating new user profile', { userId, input });

      const createMutation = {
        query: createUserProfileQuery,
        variables: {
          input: {
            ...input,
            owner: userId,
            publicProfileId: uuidv4(),
            createdAt
          }
        }
      };

      logger.debug('GraphQL create mutation details', createMutation);

      const createResponse = (await appsyncClient.graphql(
        createMutation
      )) as GraphQLResult<CreateUserProfileResponse>;

      if (createResponse.errors?.length) {
        logger.error('GraphQL create mutation returned errors', {
          errors: createResponse.errors
        });
        throw new Error(
          createResponse.errors.map((error) => error.message).join(', ')
        );
      }

      logger.info(`User profile created successfully for userId: ${userId}`, {
        displayName: createResponse.data?.createUserProfile?.displayName,
        owner: createResponse.data?.createUserProfile?.owner
      });

      return {
        operation: 'CREATE',
        data: createResponse
      };
    }
  } catch (error: any) {
    logger.error('Error occurred while upserting user profile', {
      error: error as Error,
      errorMessage: error.message,
      errorStack: error.stack,
      userId
    });
    throw new Error('FAILED_TO_UPDATE_USER_PROFILE');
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
  const { customUuid, firstName, lastName, email, phoneNumber } = input;

  logger.info(`Setting Braze user attributes for userId: ${customUuid}`);
  logger.debug('Braze attributes to be set', { customUuid, input });

  const attributes = {
    ...(firstName ? { first_name: firstName } : {}),
    ...(lastName ? { last_name: lastName } : {}),
    email,
    phone: phoneNumber
  };

  try {
    const response = await brazeAxios.post('/users/track', {
      attributes: [{ external_id: customUuid, ...attributes }]
    });

    logger.info(
      `Successfully set Braze user attributes for userId: ${customUuid}`
    );
    logger.debug('Braze response', { response: response.data });

    return response.data;
  } catch (error: any) {
    logger.error('Error setting Braze user attributes', {
      errorMessage: error.message,
      errorStack: error.stack,
      customUuid,
      attributes
    });
    // throw error; // gracefully fail rather than blocking singup flow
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
  let {
    firstName,
    lastName,
    customUuid,
    email,
    userName,
    paypalEmail,
    firstPromoterId,
    referralCode
  } = input;

  logger.info(`Setting Firstpromoter account for email: ${email}`);

  let firstPromoterUser: FirstpromoterUser | undefined;
  let shouldNeedUpdate = false;

  const cleanReferralCode = transformReferralCode(referralCode);

  logger.debug('Firstpromoter account to be setup', {
    email,
    input,
    cleanReferralCode
  });

  if (firstPromoterId) {
    try {
      logger.info(
        'Attempting to find existing promoter with existing firstpromoter id'
      );
      const { data: existingUser } = await firstPromoterAxios.get(
        '/promoters/show',
        {
          params: { id: firstPromoterId }
        }
      );
      firstPromoterUser = existingUser;
      logger.debug(`Firstpromoter account found with id: ${firstPromoterId}`, {
        firstPromoterUser
      });
    } catch {}
  }

  if (!firstPromoterUser && email) {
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
  }

  if (!firstPromoterUser) {
    try {
      logger.info(
        'Firstpromoter account not found, creating new user in firstpromoter'
      );
      const { data: newUser } = await firstPromoterAxios.post(
        '/promoters/create',
        {
          cust_id: customUuid,
          email,
          first_name: lastName,
          last_name: firstName,
          ...(cleanReferralCode ? { ref_id: cleanReferralCode } : {}),
          ...(paypalEmail ? { paypal_email: paypalEmail } : {})
        }
      );
      firstPromoterUser = newUser;
      logger.debug(`Firstpromoter account created with user email: ${email}`, {
        firstPromoterUser
      });
    } catch (error: any) {
      if (
        error?.response?.data?.['company_user.user.email']?.[0] ===
        'has already been taken'
      ) {
        shouldNeedUpdate = true;
      } else {
        logger.error('Firstpromoter account create error', {
          firstName,
          lastName,
          customUuid,
          email,
          error
        });
      }
    }
  } else {
    shouldNeedUpdate = true;
  }

  if (shouldNeedUpdate) {
    const attributesToUpdate: Record<string, string> = {};

    if (firstName && firstPromoterUser?.profile?.first_name !== firstName) {
      attributesToUpdate['first_name'] = firstName;
    }

    if (lastName && firstPromoterUser?.profile?.last_name !== lastName) {
      attributesToUpdate['last_name'] = lastName;
    }

    if (email && firstPromoterUser?.email !== email) {
      attributesToUpdate['email'] = email;
    }

    if (
      paypalEmail &&
      firstPromoterUser?.profile?.paypal_email !== paypalEmail
    ) {
      attributesToUpdate['paypal_email'] = paypalEmail;
    }

    if (
      cleanReferralCode &&
      firstPromoterUser?.default_ref_id !== cleanReferralCode
    ) {
      attributesToUpdate['new_ref_id'] = cleanReferralCode;
    }

    if (customUuid && firstPromoterUser?.cust_id !== customUuid) {
      attributesToUpdate['new_cust_id'] = customUuid;
    }

    if (Object.keys(attributesToUpdate).length) {
      try {
        logger.info('Updating firstpromoter account with missing properties');
        const { data: updatedUser } = await firstPromoterAxios.put(
          '/promoters/update',
          {
            promoter_email: email,
            ...(firstPromoterUser ? { id: firstPromoterUser.id } : {}),
            ...attributesToUpdate
          }
        );

        firstPromoterUser = updatedUser;
        logger.debug('Firstpromoter account updated', {
          firstPromoterUser
        });
      } catch (error: any) {
        logger.error('Firstpromoter account update error', {
          firstName,
          lastName,
          customUuid,
          email,
          error
        });
      }
    }
  }

  firstPromoterId = firstPromoterUser?.id?.toString?.() || '';

  if (firstPromoterId) {
    await upsertExternalIdentifier(
      userName,
      'FIRST_PROMOTER',
      firstPromoterId,
      logger
    );
  } else {
    logger.error('Firstpromoter Signup Error', {
      firstName,
      lastName,
      customUuid,
      email
    });
  }

  return firstPromoterUser;
}

// Formats user name information into standardized formats
export function formatUserName(
  params: {
    given_name?: string | null;
    family_name?: string | null;
    name?: string | null;
  },
  logger: Logger
) {
  const { given_name, family_name, name } = params;

  try {
    // Cognito does not allow some characters in names, so we need to remove them.
    const cleanName = (input: string) =>
      input.replace(/[^\p{L}\p{M}\p{S}\p{N}\p{P}\t\n\r  　]+/gu, '').trim();

    const firstName = cleanName(given_name || '');
    const lastName = cleanName(family_name || '');
    const fullName = cleanName(
      name?.trim() || [firstName, lastName].join(' ').trim()
    );

    return {
      family_name: lastName,
      given_name: firstName,
      name: fullName
    };
  } catch (error: any) {
    logger.error('Error formatting user name', {
      error: error.message
    });
    throw error;
  }
}

// Function to parse a full name into first and last names
export function parseFullName(
  fullName: string | null | undefined,
  logger: Logger
): {
  given_name: string;
  family_name: string;
  name: string;
} {
  if (!fullName || typeof fullName !== 'string') {
    logger.warn('Invalid fullName input', { fullName });
    return { given_name: '', family_name: '', name: '' };
  }

  const trimmedName = fullName.trim();
  logger.debug('Parsing fullName', { trimmedName });

  if (!trimmedName) {
    logger.debug('Input is empty after trimming spaces', { trimmedName });
    return { given_name: '', family_name: '', name: '' };
  }

  const nameParts = trimmedName.split(/\s+/);
  logger.debug('Split fullName into parts', { nameParts });

  const given_name = nameParts[0];
  const family_name =
    nameParts.length > 1 ? nameParts.slice(1).join(' ') : null;

  const result = formatUserName({ given_name, family_name }, logger);
  logger.debug('Formatted name object', { result });

  return result;
}
