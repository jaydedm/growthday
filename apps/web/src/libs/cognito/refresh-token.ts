import { getCognitoUser } from './get-cognito-user';
import {
  AuthenticationDetails,
  CognitoRefreshToken,
  CognitoUserSession,
} from 'amazon-cognito-identity-js';

export async function refreshToken(input: {
  email: string;
  refreshToken: string;
}) {
  const cognitoUser = getCognitoUser(input.email);

  const RefreshToken = new CognitoRefreshToken({
    RefreshToken: input.refreshToken,
  });

  return new Promise<CognitoUserSession>((resolve, reject) =>
    cognitoUser.refreshSession(RefreshToken, (err, session) => {
      if (err) {
        reject(err);
      } else {
        resolve(session);
      }
    })
  );
}
