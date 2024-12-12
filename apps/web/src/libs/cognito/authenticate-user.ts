import { getCognitoUser } from './get-cognito-user';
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

export async function authenticateUser(input: {
  username: string;
  password: string;
}) {
  const authenticationDetails = new AuthenticationDetails({
    Username: input.username,
    Password: input.password
  });

  const cognitoUser = getCognitoUser(input.username);

  try {
    return await cognitoLogin(cognitoUser, authenticationDetails);
  } catch (error: any) {
    if (error.message?.includes('PASSWORD_MIGRATION_REQUIRED')) {
      const authenticationDetailsWithMetadata = new AuthenticationDetails({
        Username: input.username,
        Password: input.password,
        ClientMetadata: {
          password: input.password
        }
      });
      return await cognitoLogin(cognitoUser, authenticationDetailsWithMetadata);
    }
  }
}
