import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { AttributeType } from '@aws-sdk/client-cognito-identity-provider';
import { AppSyncIdentityCognito } from 'aws-lambda/trigger/appsync-resolver';
import type { Schema } from '../../../data/resource';
import { env } from '$amplify/env/complete-profile';

import {
  CognitoIdentityProviderClient,
  AdminSetUserPasswordCommand,
  AdminSetUserPasswordCommandInput,
  AdminUpdateUserAttributesCommandInput,
  AdminUpdateUserAttributesCommand
} from '@aws-sdk/client-cognito-identity-provider';
import { getEnvVarBySuffix } from '../../../utils/get-env-var-by-suffix';
import { appsyncClient } from '../../utils/appsync-client';
import { assertAuthValidation } from '../../utils/validations';
import { formatUserName, upsertUserProfile } from '../utils';

const client = new CognitoIdentityProviderClient();

const userPoolId = getEnvVarBySuffix(env, 'AUTH_USERPOOL_ID');

// Initialize the logger with a specific log level and service name
const logger = new Logger({
  logLevel: env.LOG_LEVEL as LogLevel,
  serviceName: 'complete-profile-handler'
});

async function updateUserAttributes(
  identity: AppSyncIdentityCognito,
  args: Schema['completeProfile']['functionHandler']['arguments']
): Promise<boolean> {
  const { username, claims } = identity;
  const { given_name, family_name, phone_number } = args;

  const formattedName = formatUserName(
    {
      given_name,
      family_name
    },
    logger
  );

  const userAttributes: AttributeType[] = [
    {
      Name: 'custom:profile_completed',
      Value: 'true'
    }
  ];

  if (phone_number && claims?.phone_number !== phone_number) {
    userAttributes.push({
      Name: 'phone_number',
      Value: phone_number
    });
  }

  if (
    formattedName.given_name &&
    claims?.given_name !== formattedName.given_name
  ) {
    userAttributes.push({
      Name: 'given_name',
      Value: formattedName.given_name
    });
  }

  if (
    formattedName.family_name &&
    claims?.family_name !== formattedName.family_name
  ) {
    userAttributes.push({
      Name: 'family_name',
      Value: formattedName.family_name
    });
  }

  if (formattedName.name && claims?.name !== formattedName.name) {
    userAttributes.push({
      Name: 'name',
      Value: formattedName.name
    });
  }

  try {
    logger.info('Updating user attributes', {
      username,
      attributes: userAttributes
    });

    const params: AdminUpdateUserAttributesCommandInput = {
      Username: username,
      UserPoolId: userPoolId,
      UserAttributes: userAttributes
    };

    const command = new AdminUpdateUserAttributesCommand(params);
    await client.send(command);

    logger.info('Successfully updated user attributes', {
      username,
      updatedAttributes: userAttributes.map((attr) => attr.Name)
    });

    return true;
  } catch (error: any) {
    logger.error('Failed to update user attributes', {
      username,
      error: error.message,
      errorStack: error.stack,
      attributes: userAttributes
    });
    throw new Error('FAILED_TO_UPDATE_USER_ATTRIBUTES');
  }
}

async function updateUserPassword(
  identity: AppSyncIdentityCognito,
  password: string
): Promise<boolean> {
  const { username } = identity;

  try {
    logger.info('Updating user password', { username });

    const params: AdminSetUserPasswordCommandInput = {
      Username: username,
      UserPoolId: userPoolId,
      Password: password,
      Permanent: true
    };

    const command = new AdminSetUserPasswordCommand(params);
    await client.send(command);

    logger.info('Successfully updated user password', { username });

    return true;
  } catch (error: any) {
    logger.error('Failed to update user password', {
      username,
      error: error.message,
      errorStack: error.stack
    });
    throw new Error('FAILED_TO_UPDATE_USER_PASSWORD');
  }
}

export const handler: Schema['completeProfile']['functionHandler'] = async (
  event
) => {
  const logger = new Logger({ serviceName: 'complete-profile' });

  try {
    assertAuthValidation(event);

    const { given_name, family_name, phone_number, password } =
      event.arguments ?? {};
    const identity = event.identity as AppSyncIdentityCognito;
    const { claims } = identity;

    logger.debug('Processing complete profile request', {
      given_name,
      family_name,
      phone_number,
      hasPassword: !!password
    });

    // Check if profile is already completed
    if (claims['custom:profile_completed'] === 'true') {
      logger.error('Cannot complete profile: Profile already completed');
      throw new Error('PROFILE_ALREADY_COMPLETED');
    }

    const formattedName = formatUserName(
      {
        given_name,
        family_name
      },
      logger
    );

    // Update password if provided
    if (password) {
      await updateUserPassword(identity, password);
    } else {
      logger.info('Skipping password update as no password was provided');
    }

    // Update user profile
    await upsertUserProfile(
      identity.username,
      { displayName: formattedName.name },
      appsyncClient,
      logger
    );

    // Update user attributes (including phone number and name fields)
    await updateUserAttributes(identity, event.arguments);

    logger.info('Successfully completed profile update');
    return {
      ...formattedName,
      phone_number
    };
  } catch (error: any) {
    logger.error('Failed to complete profile', {
      error: error.message,
      errorStack: error.stack
    });

    // Handle specific error types
    if (
      [
        'PROFILE_ALREADY_COMPLETED',
        'FAILED_TO_UPDATE_USER_ATTRIBUTES',
        'FAILED_TO_UPDATE_USER_PASSWORD',
        'FAILED_TO_UPDATE_USER_PROFILE'
      ].includes(error.message)
    ) {
      throw error;
    }

    // For unknown errors
    throw new Error('PROFILE_UPDATE_FAILED');
  }
};
