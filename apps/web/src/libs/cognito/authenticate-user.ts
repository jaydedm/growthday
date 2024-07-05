import { getCognitoUser } from './get-cognito-user';
import {
  AuthenticationDetails,
  CognitoUserSession,
} from 'amazon-cognito-identity-js';

export async function authenticateUser(input: {
  email: string;
  password: string;
}) {
  const authenticationDetails = new AuthenticationDetails({
    Username: input.email,
    Password: input.password,
  });

  const cognitoUser = getCognitoUser(input.email);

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
            onFailure,
          }
        );
      },
    })
  );
}
