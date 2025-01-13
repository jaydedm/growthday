import {
  findUserByEmail,
  findUserById,
  getUserAttributesObject
} from '../../../functions/utils/cognito';
import { getEnvVarBySuffix } from '../../../utils/get-env-var-by-suffix';
import { UserType } from '@aws-sdk/client-cognito-identity-provider';
import { UserProfile } from '../types/types-cognito';
import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';

const userPoolId = getEnvVarBySuffix(process.env, 'AUTH_USERPOOL_ID');

const logger = new Logger({
  serviceName: 'CognitoService',
  logLevel: process.env.LOG_LEVEL as LogLevel
});

/**
 * Fetches user profile including email, name and user UUID form Cognito.
 */
export async function fetchUserProfileFromCognitoByEmail(
  email: string
): Promise<UserProfile | null> {
  const cognitoUser = await findUserByEmail({
    userPoolId,
    email
  });

  return toUserProfile(cognitoUser);
}

/**
 * Fetches user profile including email, name and user UUID from Cognito.
 */
export async function fetchUserProfileFromCognitoById(
  userId: string
): Promise<UserProfile | null> {
  logger.info(`Fetching user profile for user ID: ${userId}`);

  const cognitoUser = await findUserById({
    userPoolId,
    userId
  });

  const userProfile = toUserProfile(cognitoUser);

  logger.info(`Fetched user: ${userProfile?.email}`);

  return userProfile;
}

function toUserProfile(cognitoUser: UserType | undefined): UserProfile | null {
  return cognitoUser
    ? mapUserAttributesToUserProfile(
        cognitoUser,
        getUserAttributesObject(cognitoUser.Attributes)
      )
    : null;
}

export function mapUserAttributesToUserProfile(
  cognitoUser: UserType,
  userAttributes: Record<string, string>
): UserProfile {
  return {
    email: userAttributes.email,
    uuid: userAttributes['custom:uuid'],
    familyName: userAttributes.family_name,
    givenName: userAttributes.given_name,
    fullName: userAttributes.name,
    phoneNumber: userAttributes.phone_number,
    username: cognitoUser.Username
  };
}
