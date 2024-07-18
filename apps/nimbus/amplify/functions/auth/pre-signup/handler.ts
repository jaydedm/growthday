import { env } from '$amplify/env/pre-sign-up';
import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { UserType } from '@aws-sdk/client-cognito-identity-provider';
import { PreSignUpTriggerHandler } from 'aws-lambda';
import {
  createUser,
  findUserByEmail,
  linkSocialAccount,
  setUserPassword
} from '../../utils/cognito';
import { generatePassword } from '../../utils/generate-password';
import { checkKeycloakUserExists } from '../../utils/keycloak';

const logger = new Logger({
  serviceName: 'PreSignUpTrigger',
  logLevel: env.LOG_LEVEL as LogLevel
});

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
 * @returns The profile picture URL if the input is valid; otherwise, an empty string.
 */
function getProfilePictureUrl(input: string) {
  if (!input) return '';

  // First, try to parse the input as a URL.
  try {
    const url = new URL(input);
    return url.href;
  } catch (error) {
    logger.debug('Input is not a valid URL, trying as JSON', { input });
  }

  // Second, try to parse the input as JSON.
  try {
    const json = JSON.parse(input);
    if (json.data && json.data.url) {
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
 * @returns Array with provider name and provider user ID
 */
function parseProviderInfo(userName: string): [string, string] {
  let [providerName, providerUserId] = userName.split('_');
  providerName = providerName.charAt(0).toUpperCase() + providerName.slice(1);
  return [providerName, providerUserId];
}

export const handler: PreSignUpTriggerHandler = async (event) => {
  logger.info('Handling pre-sign-up event', {
    userName: event.userName,
    source: event.triggerSource
  });
  logger.debug('Event', { event });

  const { triggerSource, userPoolId, userName, request } = event;

  const {
    userAttributes: { email, given_name, family_name, picture, name }
  } = request;

  switch (triggerSource) {
    case 'PreSignUp_ExternalProvider': {
      let user: UserType | undefined;

      try {
        user = await findUserByEmail({ email, userPoolId });
      } catch (error: any) {
        logger.error('Error finding user', {
          errorMessage: error.message,
          errorStack: error.stack,
          user
        });
        throw error;
      }

      const [providerName, providerUserId] = parseProviderInfo(userName);

      if (user) {
        logger.info('User found, linking social account', {
          user,
          providerName,
          providerUserId
        });

        try {
          const linkSocialAccountResponse = await linkSocialAccount({
            userPoolId,
            cognitoUsername: user.Username,
            providerName: providerName,
            providerUserId: providerUserId
          });

          logger.info('Social account linked', {
            response: linkSocialAccountResponse
          });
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
      } else {
        logger.info('User not found, checking in keycloak');

        let userExistsInKeycloak = false;
        try {
          userExistsInKeycloak = (await checkKeycloakUserExists(email))
            .userExists;
        } catch (error: any) {
          logger.error('Error checking Keycloak user existence', {
            errorMessage: error.message,
            errorStack: error.stack,
            username: event.userName
          });
          throw error;
        }

        if (userExistsInKeycloak) {
          logger.error('User exists in keycloak, return account exists error');
          throw new Error('ACCOUNT_EXISTS_ERROR');
        }

        logger.error(
          'User does not exist in keycloak as well, creating new user'
        );

        let newUser: UserType | undefined;

        try {
          newUser = await createUser(
            {
              userPoolId,
              email
            },
            {
              given_name,
              family_name,
              name,
              email,
              picture: getProfilePictureUrl(picture),
              email_verified: 'true'
            }
          );

          if (!newUser) {
            throw new Error('Failed to create user');
          }

          logger.info('New user account created', { newUser });
        } catch (error: any) {
          logger.error('Error creating new user', {
            errorMessage: error.message,
            errorStack: error.stack,
            email
          });
          throw error;
        }

        try {
          const setUserPasswordResponse = await setUserPassword({
            userPoolId,
            username: newUser.Username,
            password: generatePassword()
          });

          logger.info('New password set for the account', {
            response: setUserPasswordResponse
          });
        } catch (error: any) {
          logger.error('Error setting password for new user', {
            errorMessage: error.message,
            errorStack: error.stack,
            newUser
          });
          throw error;
        }

        try {
          const linkSocialAccountResponse = await linkSocialAccount({
            userPoolId,
            cognitoUsername: newUser.Username,
            providerName,
            providerUserId
          });

          logger.info('Social account linked', {
            response: linkSocialAccountResponse
          });
        } catch (error: any) {
          logger.error('Error linking social account for new user', {
            errorMessage: error.message,
            errorStack: error.stack,
            newUser,
            providerName,
            providerUserId
          });
          throw error;
        }
      }

      break;
    }

    case 'PreSignUp_SignUp': {
      let userExists = false;
      try {
        userExists = (await checkKeycloakUserExists(email)).userExists;
      } catch (error: any) {
        logger.error('Error checking Keycloak user existence', {
          errorMessage: error.message,
          errorStack: error.stack,
          username: event.userName
        });
        throw error;
      }

      if (userExists) {
        throw new Error('ACCOUNT_EXISTS_ERROR');
      }
      break;
    }
  }

  // set the email_verified to true so that the user doesn't have to verify the email
  // set the autoConfirmUser to true so that the user doesn't have to confirm the signup
  event.response.autoConfirmUser = true;
  event.response.autoVerifyEmail = true;

  return event;
};
