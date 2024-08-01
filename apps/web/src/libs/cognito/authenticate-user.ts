import { getCognitoUser } from './get-cognito-user';
import {
  AuthenticationDetails,
  CognitoUserSession
} from 'amazon-cognito-identity-js';

export async function authenticateUser(input: {
  username: string;
  password: string;
}) {
  const authenticationDetails = new AuthenticationDetails({
    Username: input.username,
    Password: input.password
  });

  const cognitoUser = getCognitoUser(input.username);

  return new Promise<CognitoUserSession>((onSuccess, onFailure) =>
    cognitoUser.authenticateUser(authenticationDetails, {
      onSuccess,
      onFailure,
      newPasswordRequired: (userAttributes, requiredAttributes) => {
        delete userAttributes.email_verified;
        cognitoUser.completeNewPasswordChallenge(
          input.password as string,
          requiredAttributes,
          {
            onSuccess,
            onFailure
          }
        );
      }
    })
  );
}
