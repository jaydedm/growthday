import { AppSyncIdentityCognito } from 'aws-lambda/trigger/appsync-resolver';
import type { Schema } from '../../../data/resource';
import { env } from '$amplify/env/update-cognito-user';

import {
  CognitoIdentityProviderClient,
  AdminUpdateUserAttributesCommand,
  AdminUpdateUserAttributesCommandInput,
  AdminSetUserPasswordCommand,
  AdminSetUserPasswordCommandInput
} from '@aws-sdk/client-cognito-identity-provider';
import { getEnvVarBySuffix } from '../../../utils/get-env-var-by-suffix';

const client = new CognitoIdentityProviderClient();

const userPoolId = getEnvVarBySuffix(env, 'AUTH_USERPOOL_ID');

export const handler: Schema['updateCognitoUser']['functionHandler'] = async (
  event
) => {
  if (!event.identity) {
    throw new Error('UNAUTHENTICATED');
  }

  const { phoneNumber, password } = event.arguments ?? {};
  const { username, claims } = event.identity as AppSyncIdentityCognito;

  if (phoneNumber && claims?.phone_number !== phoneNumber) {
    try {
      console.log('Updating phone number', {
        username,
        phoneNumber
      });
      const params: AdminUpdateUserAttributesCommandInput = {
        Username: username,
        UserPoolId: userPoolId,
        UserAttributes: [
          {
            Name: 'phone_number',
            Value: phoneNumber
          }
        ]
      };
      const command = new AdminUpdateUserAttributesCommand(params);
      await client.send(command);
    } catch (error) {
      console.error(error);
      return false;
    }
  } else {
    console.log('Skipping phone number update since they are unchanged', {
      username,
      phoneNumber
    });
  }

  try {
    console.log('Updating user password', { username });
    const params: AdminSetUserPasswordCommandInput = {
      Username: username,
      UserPoolId: userPoolId,
      Password: password,
      Permanent: true
    };
    const command = new AdminSetUserPasswordCommand(params);
    await client.send(command);
  } catch (error) {
    console.error(error);
    return false;
  }

  return true;
};
