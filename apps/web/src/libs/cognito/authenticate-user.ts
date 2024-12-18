import { getCognitoUser } from './cognito-utils';
import {
  AuthenticationDetails,
  CognitoUser,
  CognitoUserSession,
  IAuthenticationCallback
} from 'amazon-cognito-identity-js';

async function cognitoLogin(
  cognitoUser: CognitoUser,
  authenticationDetails: AuthenticationDetails
) {
  return new Promise<CognitoUserSession>((onSuccess, onFailure) => {
    const callbacks: IAuthenticationCallback = {
      onSuccess,
      onFailure,
      newPasswordRequired: (userAttributes, requiredAttributes) => {
        delete userAttributes.email_verified;
        cognitoUser.completeNewPasswordChallenge(
          authenticationDetails.getPassword(),
          requiredAttributes,
          {
            onSuccess,
            onFailure
          }
        );
      }
    };

    cognitoUser.authenticateUser(authenticationDetails, callbacks);
  });
}

export type AuthenticateUserInput = {
  email: string;
  password: string;
};

export async function authenticateUser(input: AuthenticateUserInput) {
  const authenticationDetails = new AuthenticationDetails({
    Username: input.email,
    Password: input.password
  });

  const cognitoUser = getCognitoUser(input.email);

  try {
    return await cognitoLogin(cognitoUser, authenticationDetails);
  } catch (error: any) {
    if (error.message?.includes('PASSWORD_MIGRATION_REQUIRED')) {
      const authenticationDetailsWithMetadata = new AuthenticationDetails({
        Username: input.email,
        Password: input.password,
        ClientMetadata: {
          password: input.password
        }
      });
      return await cognitoLogin(cognitoUser, authenticationDetailsWithMetadata);
    }
    throw error;
  }
}
