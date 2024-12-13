import { env } from '$amplify/env/pre-sign-up';
import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { PreSignUpTriggerHandler } from 'aws-lambda';
import { PreSignUpTriggerEvent } from 'aws-lambda/trigger/cognito-user-pool-trigger/pre-signup';
import { appsyncClient } from '../../utils/appsync-client';
import {
  createUser,
  findUserByEmail,
  updateUserAttributes
} from '../../utils/cognito';
import { checkKeycloakUserExists } from '../../utils/keycloak';
import {
  upsertUserProfile,
  formatUserName,
  linkUserSocialAccount,
  parseProviderInfo,
  setBrazeUserAttributes,
  setPassword,
  setupFirstpromoterAccount
} from '../utils';

const logger = new Logger({
  serviceName: 'PreSignUpTrigger',
  logLevel: env.LOG_LEVEL as LogLevel
});

/**
 * Handles sign-up for users from external providers (e.g., Google, Facebook).
 *
 * This function manages finding an existing user, linking social accounts, or creating
 * a new user in Cognito and Keycloak as needed.
 *
 * @param event - The Cognito PreSignUp trigger event.
 * @throws Will throw an error if any operation (user lookup, creation, linking) fails.
 */
async function handleExternalProvider(event: PreSignUpTriggerEvent) {
  const {
    userPoolId,
    userName,
    request: {
      userAttributes: { email, given_name, family_name, name }
    }
  } = event;
  logger.debug('Handling external provider sign-up', {
    userPoolId,
    userName,
    email
  });

  let user;

  try {
    user = await findUserByEmail({ email, userPoolId });
    logger.debug('User lookup result', { email, found: !!user });
  } catch (error: any) {
    logger.error('Error finding user by email', { error: error.message });
    throw error;
  }

  const [providerName, providerUserId] = parseProviderInfo(userName, logger);

  if (user) {
    logger.debug('User found, proceeding to link social account', {
      user,
      providerName,
      providerUserId
    });
    await linkUserSocialAccount(
      userPoolId,
      user,
      providerName,
      providerUserId,
      logger
    );
  } else {
    logger.info('User not found in Cognito, checking Keycloak', { email });

    const keycloakUser = await checkKeycloakUserExists(email);

    logger.info('User status in Keycloak', {
      userExists: keycloakUser.userExists,
      userId: keycloakUser.userId
    });

    logger.info('Creating new user in Cognito');
    try {
      const formattedName = formatUserName(
        {
          given_name: keycloakUser?.firstName || given_name,
          family_name: keycloakUser?.lastName || family_name,
          name: keycloakUser?.name || name
        },
        logger
      );

      const newUser = await createUser(
        { userPoolId, email },
        {
          ...formattedName,
          email,
          email_verified: 'true',
          'custom:profile_completed': 'true',
          ...(keycloakUser?.userId
            ? { 'custom:uuid': keycloakUser.userId }
            : {})
        }
      );

      if (!newUser?.Username) {
        throw new Error('Failed to create user');
      }
      logger.info('New user account created', { newUser });

      const username = newUser.Username;
      const customUuid = keycloakUser?.userId || username;

      const firstpromoterId = await setupFirstpromoterAccount(
        {
          email,
          firstName: formattedName.given_name,
          lastName: formattedName.family_name,
          customUuid
        },
        logger
      );

      await Promise.all([
        linkUserSocialAccount(
          userPoolId,
          newUser,
          providerName,
          providerUserId,
          logger
        ),
        setPassword(userPoolId, username, logger),

        updateUserAttributes(
          { userPoolId, username },
          {
            'custom:uuid': customUuid,
            'custom:first_promoter_id': firstpromoterId
          }
        ),
        setBrazeUserAttributes(
          {
            customUuid,
            firstName: formattedName.given_name,
            lastName: formattedName.family_name,
            email
          },
          logger
        ),
        upsertUserProfile(
          username,
          { displayName: formattedName.name },
          appsyncClient,
          logger
        )
      ]);
    } catch (error: any) {
      logger.error('Error processing new user', { error: error.message });
      throw error;
    }
  }
}

/**
 * Handles sign-up for users who sign up directly (not via an external provider).
 *
 * This function checks if a user with the given email exists in Keycloak.
 *
 * @param event - The Cognito PreSignUp trigger event.
 * @throws Will throw an error if the user exists in Keycloak.
 */
async function handleSignUp(event: PreSignUpTriggerEvent) {
  const { email } = event.request.userAttributes;
  logger.debug('Handling normal sign-up', { email });
  const { userExists } = await checkKeycloakUserExists(email);
  if (userExists) {
    logger.error('User exists in Keycloak, aborting');
    throw new Error('ACCOUNT_EXISTS_ERROR');
  }
}

/**
 * AWS Lambda handler for the Cognito PreSignUp trigger event.
 *
 * This handler processes both normal sign-ups and external provider sign-ups.
 * It performs checks, links social accounts, and manages user attributes as needed.
 *
 * @param event - The Cognito PreSignUp trigger event.
 * @returns The modified event with autoConfirmUser set to true.
 * @throws Will throw an error if any step of the sign-up process fails.
 */
export const handler: PreSignUpTriggerHandler = async (event) => {
  logger.info('Handling pre-sign-up event', {
    userName: event.userName,
    source: event.triggerSource
  });
  logger.debug('Received event', { event });

  try {
    switch (event.triggerSource) {
      case 'PreSignUp_ExternalProvider':
        await handleExternalProvider(event);
        break;
      case 'PreSignUp_SignUp':
        await handleSignUp(event);
        break;
    }

    // set the autoConfirmUser to true so that the user doesn't have to confirm the signup
    event.response.autoConfirmUser = true;
    logger.debug('User auto-confirmed');
    return event;
  } catch (error: any) {
    logger.error('Handler failed', { error: error.message });
    throw error;
  }
};
